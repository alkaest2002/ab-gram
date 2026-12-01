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
 * `<svg>`. When any nodes are dimmed, emphasized edges and the connected-node
 * circles are reordered for paint order. The SVG is not rebuilt, and the
 * isolated-node group is left where the plot put it.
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
 * @returns {void}
 */
export function useSvgEmphasis(containerRef, dimmedNodes, svgContent) {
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
      const svg = container.querySelector("svg");
      if (!svg) return;

      // Get accent and dimmed marker IDs from the SVG dataset.
      const accentMarker = svg.dataset.accentMarker;
      const dimmedMarker = svg.dataset.dimmedMarker;

      // Toggle classes on node circles and labels.
      container.querySelectorAll("[data-node]").forEach((el) => {
        el.classList.toggle("is-dimmed", dimmed.has(el.dataset.node));
      });

      // Toggle classes on edges and swap arrowhead marker URLs.
      container.querySelectorAll("[data-source]").forEach((el) => {
        const isDimmed = dimmed.has(el.dataset.source);
        el.classList.toggle("is-dimmed", isDimmed);

        // Swap the marker-end reference so the arrowhead color matches.
        if (el.hasAttribute("marker-end")) {
          const markerId = isDimmed ? dimmedMarker : accentMarker;
          el.setAttribute("marker-end", `url(#${markerId})`);
        }
      });

      // SVG has no z-index: paint order follows document order. Only elements
      // that should sit higher are moved, by appending them to the root. Dimmed
      // edges stay put. After the moves the root contains, in paint order:
      // dimmed edges, the untouched isolated-node group, emphasized edges,
      // dimmed connected nodes, emphasized connected nodes. Emphasized circles
      // therefore cover emphasized edges, and both sit above the dimmed edges;
      // dimmed circles cover the edges beneath them.
      //
      // Only the connected nodes (direct `<svg>` children) are reordered. The
      // isolated nodes live inside a translated `<g>`; re-appending them to the
      // root would drop that transform and shift them up into the graph.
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
