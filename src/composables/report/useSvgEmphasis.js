// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { watchEffect } from "vue";

/**
 * Toggle `.is-dimmed` CSS classes on SVG elements injected via `v-html`.
 *
 * The SVG produced by `snaPlots.js` stamps every node element with
 * `data-node="<id>"` and every edge with `data-source="<id>"` (the edge's
 * source, not its target). This composable watches a reactive `dimmedNodes`
 * set and flips `.is-dimmed` on matching elements. An edge is dimmed when its
 * source is dimmed, even if the target is not. Non-mutual edges also swap
 * `marker-end` between the accent and dimmed marker ids stored on the root
 * When any nodes are dimmed, the plot is restacked. Dimmed edges and the
 * isolated-node group stay where the plot put them; emphasized edges, then
 * dimmed connected nodes, then emphasized connected nodes are appended.
 * Dimmed circles are meant to cover the edges under them. The SVG is not rebuilt.
 *
 * The effect uses `flush: 'post'` so it runs *after* Vue has patched the DOM,
 * guaranteeing that the `v-html` content is present when we query it.
 *
 * @param {import("vue").Ref<HTMLElement|null>} containerRef
 *   Template ref wrapping the `v-html` div that holds the injected SVG.
 * @param {import("vue").ComputedRef<Set<string>>} dimmedNodes
 *   The set of node ids that should currently appear dimmed.
 * @param {import("vue").Ref<string>|import("vue").ComputedRef<string>} svgContent
 *   Reactive SVG markup string. Accessed inside the effect solely to register
 *   it as a dependency, so the effect re-runs whenever `v-html` replaces the
 *   DOM (e.g. after a worker regeneration) and classes need to be re-applied
 *   to the fresh elements.
 * @param {import("vue").ComputedRef<Set<string>>} coloredNodes
 *   Node ids to recolor warn. An edge is colored when either endpoint is in
 *   the set. Color wins over dim, on nodes and edges alike: a colored element
 *   is never also marked dimmed.
 * @returns {void}
 */
export function useSvgEmphasis(containerRef, dimmedNodes, svgContent, coloredNodes) {
  watchEffect(
    () => {
      // The element whose v-html holds the plot SVG.
      const container = containerRef.value;
      if (!container) return;

      // Track the SVG markup so the effect re-runs when v-html replaces the
      // DOM with new elements that lack the `.is-dimmed` class.
      // eslint-disable-next-line no-unused-expressions
      svgContent.value;

      const dimmed = dimmedNodes.value;
      const colored = coloredNodes.value;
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

      // Same priority on edges: either colored endpoint colors the edge. Only an
      // edge with no colored endpoint can be dimmed, and then only by its source.
      container.querySelectorAll("[data-source]").forEach((el) => {
        const isColored = colored.has(el.dataset.source) || colored.has(el.dataset.target);
        const isDimmed = !isColored && dimmed.has(el.dataset.source);
        el.classList.toggle("is-colored", isColored);
        el.classList.toggle("is-dimmed", isDimmed);

        // Swap the marker-end reference so the arrowhead color matches.
        if (el.hasAttribute("marker-end")) {
          const markerId = isColored ? warnMarker : isDimmed ? dimmedMarker : accentMarker;
          el.setAttribute("marker-end", `url(#${markerId})`);
        }
      });

      // SVG has no z-index, so paint order is document order. Dimmed edges are
      // left in place. The isolated nodes stay inside their translated `<g>`:
      // appending them to the root would drop that transform and shift them up
      // into the graph. Three appends then produce this back-to-front order:
      // dimmed edges, isolated-node group, emphasized edges, dimmed connected
      // nodes, emphasized connected nodes. Dimmed circles cover the edges under
      // them, emphasized ones included. Emphasized circles paint last.
      if (dimmed.size > 0) {
        const edges = [...svg.querySelectorAll("[data-source]")];
        const nodes = [...svg.querySelectorAll("circle[data-node]")].filter(
          (circle) => circle.parentNode === svg,
        );

        for (const edge of edges) {
          if (!edge.classList.contains("is-dimmed")) svg.appendChild(edge);
        }
        for (const circle of nodes) {
          // Each node is a circle + text pair; move both together.
          const text = circle.nextElementSibling;
          if (circle.classList.contains("is-dimmed")) {
            svg.appendChild(circle);
            if (text) svg.appendChild(text);
          }
        }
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
