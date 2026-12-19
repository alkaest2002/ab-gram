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
 * switch also dims the kind of edge it is not highlighting; color always wins
 * over dim), swaps each edge's `marker-end` between
 * the accent, dimmed and warn arrowhead markers recorded on the SVG root, and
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
 *   node is colored; incoming edges stay as generated. Color wins over dim: a
 *   colored element is never also marked dimmed.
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
      const dimmed = dimmedNodes.value;
      const colored = coloredNodes.value;
      const highlight = edgeHighlight?.value ?? { reciprocal: false, single: false };
      // The plot root. Missing until the first v-html patch has landed.
      const svg = container.querySelector("svg");
      if (!svg) return;

      // Get marker IDs from the SVG dataset.
      const accentMarker = svg.dataset.accentMarker;
      const dimmedMarker = svg.dataset.dimmedMarker;
      const warnMarker = svg.dataset.warnMarker;

      // Toggle classes on node circles and labels. Color wins, so a colored
      // node keeps its warn fill even when the emphasis filter would dim it.
      container.querySelectorAll("[data-node]").forEach((el) => {
        const isColored = colored.has(el.dataset.node);
        el.classList.toggle("is-colored", isColored);
        el.classList.toggle("is-dimmed", !isColored && dimmed.has(el.dataset.node));
      });

      // Same priority on edges, and the same direction as emphasis: only an edge
      // leaving a colored node is colored. Incoming edges are unchanged. A Legami
      // mode also dims the kind of edge it is not highlighting.
      container.querySelectorAll("[data-source]").forEach((el) => {
        // Color wins: a colored source is not dimmed, so the two classes stay exclusive.
        const isColored = colored.has(el.dataset.source);
        const isDimmed = !isColored && (dimmed.has(el.dataset.source) || edgeDimmed(el, highlight));
        el.classList.toggle("is-colored", isColored);
        el.classList.toggle("is-dimmed", isDimmed);

        // Swap the marker-end reference so the arrowhead color matches.
        if (el.hasAttribute("marker-end")) {
          // Same priority for the arrowhead: warn, then transparent, otherwise accent.
          const markerId = isColored ? warnMarker : isDimmed ? dimmedMarker : accentMarker;
          el.setAttribute("marker-end", `url(#${markerId})`);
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
      if (dimmed.size > 0 || colored.size > 0 || highlight.reciprocal || highlight.single) {
        // Snapshot before moving nodes, so later appends do not change the lists.
        const edges = [...svg.querySelectorAll("[data-source]")];
        // Connected nodes only. Isolated circles live in the translated group
        // below the graph and must stay there.
        const nodes = [...svg.querySelectorAll("circle[data-node]")].filter(
          (circle) => circle.parentNode === svg,
        );

        // Emphasized edges: neither colored nor dimmed. Above the dimmed edges
        // that were left in place.
        for (const edge of edges) {
          if (!edge.classList.contains("is-dimmed") && !edge.classList.contains("is-colored")) {
            svg.appendChild(edge);
          }
        }
        // Colored edges last, so a mutual pair does not cover the ochre stroke.
        for (const edge of edges) {
          if (edge.classList.contains("is-colored")) svg.appendChild(edge);
        }
        // Dimmed circles next, covering the edges under them. The following text
        // is that circle's label; moving it keeps the pair together.
        for (const circle of nodes) {
          const text = circle.nextElementSibling;
          if (circle.classList.contains("is-dimmed")) {
            svg.appendChild(circle);
            if (text) svg.appendChild(text);
          }
        }
        // Emphasized and colored circles paint last, above every edge.
        for (const circle of nodes) {
          const text = circle.nextElementSibling;
          if (!circle.classList.contains("is-dimmed")) {
            svg.appendChild(circle);
            if (text) svg.appendChild(text);
          }
        }
      }
    },
    { flush: "post" },
  );
}

/**
 * Whether an edge should be hidden by the current Legami highlight.
 *
 * @param {Element} edge - An SVG edge stamped with `data-source`.
 * @param {{ reciprocal: boolean, single: boolean }} highlight
 * @returns {boolean}
 */
function edgeDimmed(edge, highlight) {
  // Neither switch is a filter. Both on highlights each kind, so neither dims.
  if (highlight.reciprocal === highlight.single) return false;
  // Plots generated before `data-mutual` existed: mutual edges are the plain
  // ones, one-way edges are the ones that carry an arrowhead.
  const mutual =
    edge.dataset.mutual === "true" ||
    (edge.dataset.mutual == null && !edge.hasAttribute("marker-end"));
  return highlight.reciprocal ? !mutual : mutual;
}
