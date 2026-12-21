// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useSvgHighlight — DOM-side emphasis and coloring of the injected plot.
 *
 * Scope: decorating the SNA plot SVG that a component injects with `v-html`,
 * without ever rebuilding it. A post-flush `watchEffect` tracks the SVG markup
 * (so it re-runs after every `v-html` replacement) and the reactive
 * `coloredNodes`/`dimmedNodes` sets and the `edgeHighlight` switches, then:
 * toggles `.is-colored`/`.is-dimmed` on elements stamped with
 * `data-node`/`data-source` (edges follow their *source* node, and a Legami
 * switch dims the kind of edge it is not highlighting even when that source is
 * colored or emphasized; on nodes, color still wins over dim), swaps each
 * edge's `marker-end` between the accent, dimmed and warn arrowhead markers
 * recorded on the SVG root, and
 * restacks elements — SVG paints in document order — so the back-to-front
 * result is: dimmed edges, isolated-node group, emphasized edges, colored
 * edges, dimmed circles (covering edges beneath them), then the remaining
 * circles and labels on top.
 *
 * Out of scope: generating the SVG (`snaPlots.js` in the worker), deciding
 * which nodes are dimmed or colored (see `useNodeEmphasis` and the report
 * store), and the CSS that defines what the toggled classes look like.
 */

import { watchEffect } from "vue";

/**
 * Apply emphasis and color to SVG elements injected via `v-html`.
 *
 * The SVG produced by `snaPlots.js` stamps every node element with
 * `data-node="<id>"` and every edge with `data-source="<id>"` (the edge's
 * source, not its target). This composable watches a reactive `dimmedNodes`
 * set and flips `.is-dimmed` on matching elements. An edge is dimmed when its
 * source is dimmed, even if the target is not. Non-mutual edges also swap
 * `marker-end` between the accent and dimmed marker ids stored on the root.
 * An optional edge highlight dims kinds of edge without touching nodes. The
 * reciprocal switch keeps mutual edges and dims one-way ones; the single switch
 * does the opposite. The two are independent: both off leaves every edge as
 * generated, and both on highlights each kind, so nothing is dimmed by them.
 * Mutual edges are the ones stamped `data-mutual="true"`. Older plots omit that
 * attribute, so a missing one is treated as mutual when the edge has no
 * arrowhead (mutual edges are drawn plain) and as one-way otherwise.
 * When any nodes are dimmed or colored, or an edge switch is on, the plot is
 * restacked. SVG paints in document order, and the appends leave this
 * back-to-front order: dimmed edges, the isolated-node group, emphasized edges,
 * colored edges, dimmed connected circles with their labels, then the remaining
 * connected circles and labels. Dimmed circles are meant to cover the edges
 * under them. The SVG is not rebuilt.
 *
 * The effect uses `flush: 'post'` so it runs *after* Vue has patched the DOM,
 * guaranteeing that the `v-html` content is present when we query it.
 *
 * @param {import("vue").Ref<HTMLElement|null>} containerRef
 *   Template ref wrapping the `v-html` div that holds the injected SVG.
 * @param {import("vue").Ref<string>|import("vue").ComputedRef<string>} svgContent
 *   Reactive SVG markup string. Accessed inside the effect solely to register
 *   it as a dependency, so the effect re-runs whenever `v-html` replaces the
 *   DOM (e.g. after a worker regeneration) and classes need to be re-applied
 *   to the fresh elements.
 * @param {import("vue").ComputedRef<Set<string>>} coloredNodes
 *   Node ids to recolor warn. Like emphasis, only an edge leaving a colored
 *   node is colored; incoming edges stay as generated. On nodes, color wins
 *   over dim. On edges, a Legami switch wins over both: the kind it is not
 *   highlighting is dimmed even when its source is colored or emphasized.
 * @param {import("vue").ComputedRef<Set<string>>} dimmedNodes
 *   The set of node ids that should currently appear dimmed.
 * @param {import("vue").Ref<{ reciprocal: boolean, single: boolean }>|import("vue").ComputedRef<{ reciprocal: boolean, single: boolean }>} [edgeHighlight]
 *   Which kinds of edge stay visible. Omitted, or both flags false, highlights nothing.
 *   Read via `.value`; replacing the ref retriggers the effect, mutating the
 *   object in place does not.
 * @returns {void}
 */
export function useSvgHighlight(
  containerRef,
  svgContent,
  coloredNodes,
  dimmedNodes,
  edgeHighlight,
) {
  watchEffect(
    () => {
      // The element whose v-html holds the plot SVG.
      const container = containerRef.value;
      if (!container) return;

      // Track the SVG markup so the effect re-runs when v-html replaces the
      // DOM with new elements that lack the `.is-dimmed` class.
      // eslint-disable-next-line no-unused-expressions
      svgContent.value;

      // Snapshot the two sets and the edge switches. Reading them registers each
      // as an effect dependency.
      const dimmedNodeIds = dimmedNodes.value;
      const coloredNodeIds = coloredNodes.value;
      const edgeSwitches = edgeHighlight?.value ?? { reciprocal: false, single: false };
      // The plot root. Missing until the first v-html patch has landed.
      const svg = container.querySelector("svg");
      if (!svg) return;

      // Arrowhead marker ids recorded on the SVG root by the plot generator.
      const accentMarkerId = svg.dataset.accentMarker;
      const dimmedMarkerId = svg.dataset.dimmedMarker;
      const warnMarkerId = svg.dataset.warnMarker;

      // Toggle classes on node circles and labels. Color wins, so a colored
      // node keeps its warn fill even when the emphasis filter would dim it.
      container.querySelectorAll("[data-node]").forEach((nodeElement) => {
        const nodeId = nodeElement.dataset.node;
        const nodeIsColored = coloredNodeIds.has(nodeId);
        nodeElement.classList.toggle("is-colored", nodeIsColored);
        nodeElement.classList.toggle("is-dimmed", !nodeIsColored && dimmedNodeIds.has(nodeId));
      });

      // Edges follow their source, except a Legami switch, which wins over both
      // color and emphasis: the kind it is not highlighting is dimmed regardless
      // of the source node. Incoming edges are otherwise unchanged.
      container.querySelectorAll("[data-source]").forEach((edgeElement) => {
        const hiddenByEdgeSwitch = isEdgeKindHidden(edgeElement, edgeSwitches);
        const sourceNodeId = edgeElement.dataset.source;
        const edgeIsColored = !hiddenByEdgeSwitch && coloredNodeIds.has(sourceNodeId);
        const edgeIsDimmed =
          hiddenByEdgeSwitch || (!edgeIsColored && dimmedNodeIds.has(sourceNodeId));
        edgeElement.classList.toggle("is-colored", edgeIsColored);
        edgeElement.classList.toggle("is-dimmed", edgeIsDimmed);

        // Swap the marker-end reference so the arrowhead color matches.
        if (edgeElement.hasAttribute("marker-end")) {
          // Same priority for the arrowhead: switched-off kinds go transparent
          // first, then warn, otherwise accent.
          const markerId = edgeIsDimmed
            ? dimmedMarkerId
            : edgeIsColored
              ? warnMarkerId
              : accentMarkerId;
          edgeElement.setAttribute("marker-end", `url(#${markerId})`);
        }
      });

      // SVG has no z-index, so paint order is document order. Dimmed edges are
      // left in place. Emphasized edges are appended next, colored edges last:
      // a mutual pair is two strokes on the same line, and the later stroke
      // would otherwise hide the colored one. The isolated nodes stay inside
      // their translated `<g>`: appending them to the root would drop that
      // transform and shift them up into the graph. The appends produce this
      // back-to-front order: dimmed edges, isolated-node group, emphasized
      // edges, colored edges, dimmed connected nodes, other connected nodes.
      // Dimmed circles cover the edges under them. Other circles paint last.
      const edgeSwitchIsOn = edgeSwitches.reciprocal || edgeSwitches.single;
      if (dimmedNodeIds.size > 0 || coloredNodeIds.size > 0 || edgeSwitchIsOn) {
        // Snapshot before moving nodes, so later appends do not change the lists.
        const edgeElements = [...svg.querySelectorAll("[data-source]")];
        // Connected nodes only. Isolated circles live in the translated group
        // below the graph and must stay there.
        const connectedCircles = [...svg.querySelectorAll("circle[data-node]")].filter(
          (circle) => circle.parentNode === svg,
        );

        // Emphasized edges: neither colored nor dimmed. Above the dimmed edges
        // that were left in place.
        for (const edgeElement of edgeElements) {
          const isPlainEdge =
            !edgeElement.classList.contains("is-dimmed") &&
            !edgeElement.classList.contains("is-colored");
          if (isPlainEdge) svg.appendChild(edgeElement);
        }
        // Colored edges last, so a mutual pair does not cover the ochre stroke.
        for (const edgeElement of edgeElements) {
          if (edgeElement.classList.contains("is-colored")) svg.appendChild(edgeElement);
        }
        // Dimmed circles next, covering the edges under them. The following text
        // is that circle's label; moving it keeps the pair together.
        for (const circle of connectedCircles) {
          const label = circle.nextElementSibling;
          if (circle.classList.contains("is-dimmed")) {
            svg.appendChild(circle);
            if (label) svg.appendChild(label);
          }
        }
        // Emphasized and colored circles paint last, above every edge.
        for (const circle of connectedCircles) {
          const label = circle.nextElementSibling;
          if (!circle.classList.contains("is-dimmed")) {
            svg.appendChild(circle);
            if (label) svg.appendChild(label);
          }
        }
      }
    },
    { flush: "post" },
  );
}

/**
 * Whether an edge's kind is the one the Legami switches are currently hiding.
 *
 * Reciprocal on (and single off) hides one-way edges. Single on (and reciprocal
 * off) hides mutual edges. Both on, or both off, hides nothing.
 *
 * @param {Element} edgeElement - An SVG edge stamped with `data-source`.
 * @param {{ reciprocal: boolean, single: boolean }} edgeSwitches
 * @returns {boolean}
 */
function isEdgeKindHidden(edgeElement, edgeSwitches) {
  // Neither switch is a filter. Both on highlights each kind, so neither hides.
  if (edgeSwitches.reciprocal === edgeSwitches.single) return false;
  // Plots generated before `data-mutual` existed: mutual edges are the plain
  // ones, one-way edges are the ones that carry an arrowhead.
  const isMutualEdge =
    edgeElement.dataset.mutual === "true" ||
    (edgeElement.dataset.mutual == null && !edgeElement.hasAttribute("marker-end"));
  return edgeSwitches.reciprocal ? !isMutualEdge : isMutualEdge;
}
