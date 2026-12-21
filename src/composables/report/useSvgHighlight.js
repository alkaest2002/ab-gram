// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useSvgHighlight — DOM-side emphasis and coloring of the injected plot.
 *
 * Scope: decorating the SNA plot SVG that a component injects with `v-html`,
 * without ever rebuilding it. A post-flush `watchEffect` tracks the SVG markup
 * (so it re-runs after every `v-html` replacement) and the reactive
 * `emphasizedNodes`/`colorizedNodes`/`selectedEdges` sets, then computes
 * which nodes to emphasize, colorize or dim and which edges to show: a node is
 * dimmed when it is neither emphasized nor colorized, and an edge is shown
 * only when its type is selected and its source is emphasized or colorized (an
 * unselected type is hidden even when that source is colorized; on nodes,
 * color still wins over dim), swaps each
 * edge's `marker-end` between the accent, dimmed and warn arrowhead markers
 * recorded on the SVG root, and
 * restacks elements — SVG paints in document order — so the back-to-front
 * result is: dimmed edges, isolated-node group, emphasized edges, colored
 * edges, dimmed circles (covering edges beneath them), then the remaining
 * circles and labels on top.
 *
 * Out of scope: generating the SVG (`snaPlots.js` in the worker), owning the
 * filter intents (see `useNodeEmphasize`, `useNodeColorize` and
 * `useEdgeSelector`), and the CSS that defines what the toggled classes look
 * like.
 */

import { watchEffect } from "vue";

/**
 * Apply emphasis and color to SVG elements injected via `v-html`.
 *
 * The SVG produced by `snaPlots.js` stamps every node element with
 * `data-node="<id>"` and every edge with `data-source="<id>"` (the edge's
 * source, not its target). From the three positive sets this composable decides
 * the rest: a node is colorized when it is in `colorizedNodes`, emphasized when
 * it is in `emphasizedNodes` and not colorized, and dimmed otherwise — color
 * wins over dim. An edge follows its source, but an unselected type wins over
 * both: it is hidden even when that source is colorized or emphasized. An edge
 * is shown only when its type is selected and its source is emphasized or
 * colorized. Non-mutual edges also swap `marker-end` between the accent,
 * dimmed and warn marker ids stored on the root. Mutual edges are the ones
 * stamped `data-mutual="true"`. Older plots omit that attribute, so a missing
 * one is treated as mutual when the edge has no arrowhead (mutual edges are
 * drawn plain) and as one-way otherwise.
 * When any node is dimmed or colorized, or an edge type is hidden, the plot is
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
 * @param {import("vue").ComputedRef<Set<string>>} emphasizedNodes
 *   Node ids to keep emphasized. A node in neither this set nor `colorizedNodes`
 *   is dimmed, and so is an edge leaving it unless that edge is colorized.
 * @param {import("vue").ComputedRef<Set<string>>} colorizedNodes
 *   Node ids to recolor warn. Only an edge leaving a colorized node is colored;
 *   incoming edges stay as generated. On nodes, color wins over dim.
 * @param {import("vue").ComputedRef<Set<"reciprocal"|"single">>} [selectedEdges]
 *   Edge types to keep visible. A type absent from the set is hidden, even when
 *   its source is colorized or emphasized. Omitted, or both types present,
 *   hides nothing by types. Read via `.value`.
 * @returns {void}
 */
export function useSvgHighlight(
  containerRef,
  svgContent,
  emphasizedNodes,
  colorizedNodes,
  selectedEdges,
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

      // Snapshot the three positive sets. Reading them registers each as an
      // effect dependency. Dimming and hidden edges are derived from these.
      const emphasizedNodeIds = emphasizedNodes.value;
      const colorizedNodeIds = colorizedNodes.value;
      const selectedEdgeTypes = selectedEdges?.value ?? new Set(["reciprocal", "single"]);
      // The plot root. Missing until the first v-html patch has landed.
      const svg = container.querySelector("svg");
      if (!svg) return;

      // Arrowhead marker ids recorded on the SVG root by the plot generator.
      const accentMarkerId = svg.dataset.accentMarker;
      const dimmedMarkerId = svg.dataset.dimmedMarker;
      const warnMarkerId = svg.dataset.warnMarker;

      // Toggle classes on node circles and labels. A node is dimmed only when it
      // is neither emphasized nor colorized: color wins, so a colorized node
      // keeps its warn fill.
      let nodeIsDimmed = false;
      container.querySelectorAll("[data-node]").forEach((nodeElement) => {
        const nodeId = nodeElement.dataset.node;
        const nodeIsColorized = colorizedNodeIds.has(nodeId);
        const nodeIsEmphasized = emphasizedNodeIds.has(nodeId);
        const dimThisNode = !nodeIsColorized && !nodeIsEmphasized;
        nodeIsDimmed ||= dimThisNode;
        nodeElement.classList.toggle("is-colored", nodeIsColorized);
        nodeElement.classList.toggle("is-dimmed", dimThisNode);
      });

      // An edge is shown when its type is selected and its source is emphasized
      // or colorized. An unselected type wins over both color and emphasize, so
      // it is hidden even when that source is colorized. Incoming edges are
      // otherwise unchanged.
      container.querySelectorAll("[data-source]").forEach((edgeElement) => {
        const edgeTypeIsHidden = isEdgeTypeHidden(edgeElement, selectedEdgeTypes);
        const sourceNodeId = edgeElement.dataset.source;
        const sourceIsColorized = colorizedNodeIds.has(sourceNodeId);
        const sourceIsEmphasized = emphasizedNodeIds.has(sourceNodeId);
        const edgeIsColored = !edgeTypeIsHidden && sourceIsColorized;
        const edgeIsDimmed = edgeTypeIsHidden || (!sourceIsColorized && !sourceIsEmphasized);
        edgeElement.classList.toggle("is-colored", edgeIsColored);
        edgeElement.classList.toggle("is-dimmed", edgeIsDimmed);

        // Swap the marker-end reference so the arrowhead color matches.
        if (edgeElement.hasAttribute("marker-end")) {
          // Same priority for the arrowhead: switched-off types go transparent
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
      const edgeTypeIsHidden = selectedEdgeTypes.size < 2;
      if (nodeIsDimmed || colorizedNodeIds.size > 0 || edgeTypeIsHidden) {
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
 * Whether an edge's type is absent from the type the selector is keeping visible.
 *
 * Both types selected hides nothing. Otherwise a mutual edge is hidden unless
 * `"reciprocal"` is selected, and a one-way edge unless `"single"` is.
 *
 * @param {Element} edgeElement - An SVG edge stamped with `data-source`.
 * @param {Set<"reciprocal"|"single">} selectedEdgeTypes
 * @returns {boolean}
 */
function isEdgeTypeHidden(edgeElement, selectedEdgeTypes) {
  // Both types selected: the selector is not filtering.
  if (selectedEdgeTypes.has("reciprocal") && selectedEdgeTypes.has("single")) return false;
  // Plots generated before `data-mutual` existed: mutual edges are the plain
  // ones, one-way edges are the ones that carry an arrowhead.
  const isMutualEdge =
    edgeElement.dataset.mutual === "true" ||
    (edgeElement.dataset.mutual == null && !edgeElement.hasAttribute("marker-end"));
  const edgeType = isMutualEdge ? "reciprocal" : "single";
  return !selectedEdgeTypes.has(edgeType);
}
