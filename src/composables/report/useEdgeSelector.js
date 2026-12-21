// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useEdgeSelector — edge-selector state for the SNA plot.
 *
 * Scope: owning the committed edge-selector *intent* for a plot — `"all-on"`
 * (show both kinds), `"all-off"` (show neither), or `"custom"` (show the listed
 * kinds) — and deriving `selectedEdges`, the concrete `Set` of kinds to keep
 * visible, in one place from that intent. `setEdgeSelector` replaces the intent
 * with a snapshot (assigned by reference; pass `cloneEdgeSelectorFilter` output
 * if the caller keeps mutating its copy). The pure helpers
 * `resolveSelectedEdges` and `cloneEdgeSelectorFilter` are exported separately
 * for use without the reactive state.
 *
 * Out of scope: applying the selection to the DOM (see `useSvgHighlight`), the
 * filter-editing UI and its uncommitted draft state, and deciding which SVG
 * edge is reciprocal or single.
 */

import { computed, reactive } from "vue";

/** The two edge kinds a plot can show or hide. */
export const EDGE_KINDS = Object.freeze(["reciprocal", "single"]);

/**
 * @typedef {"reciprocal"|"single"} EdgeKind
 * @typedef {"all-on"|"all-off"|"custom"} EdgeSelectorFilter
 * @typedef {{ typeOfFilter: "all-on" | "all-off", filterValue: null }
 *   | { typeOfFilter: "custom", filterValue: EdgeKind[] }} EdgeSelectorFilterState
 */

/**
 * Resolve the set of edge kinds to keep visible for a filter intent.
 *
 * - `"all-on"`: show both kinds.
 * - `"all-off"`: show neither.
 * - `"custom"`: show the explicitly listed kinds.
 *
 * @param {EdgeSelectorFilterState} filter
 * @returns {Set<EdgeKind>}
 */
export function resolveSelectedEdges(filter) {
  switch (filter.typeOfFilter) {
    case "all-off":
      return new Set();
    case "custom":
      return new Set(filter.filterValue ?? []);
    case "all-on":
    default:
      return new Set(EDGE_KINDS);
  }
}

/**
 * Return a plain copy of a filter intent (fresh array for `"custom"`), safe to
 * pass across component boundaries.
 *
 * @param {EdgeSelectorFilterState} filter
 * @returns {EdgeSelectorFilterState}
 */
export function cloneEdgeSelectorFilter(filter) {
  return {
    typeOfFilter: filter.typeOfFilter,
    filterValue: Array.isArray(filter.filterValue) ? [...filter.filterValue] : filter.filterValue,
  };
}

// ── Stateful composable ──────────────────────────────────────────────────────

/**
 * Reactive edge-selector state for the committed SNA plot configuration.
 *
 * Owns the edge-selector intent and derives `selectedEdges` (the kinds to keep
 * visible) in a single place.
 *
 * @returns {{
 *   edgeSelectorFilter: EdgeSelectorFilterState,
 *   selectedEdges: import("vue").ComputedRef<Set<EdgeKind>>,
 *   setEdgeSelector: (state: EdgeSelectorFilterState) => void,
 * }}
 */
export function useEdgeSelector() {
  /** @type {EdgeSelectorFilterState} The edge-selector intent of the plot configuration. */
  const edgeSelectorFilter = reactive({
    typeOfFilter: "all-on",
    filterValue: null,
  });

  /** Edge kinds to keep visible — derived from the filter intent. */
  const selectedEdges = computed(() => resolveSelectedEdges(edgeSelectorFilter));

  /**
   * Replace the edge-selector intent with a snapshot.
   *
   * Assigned by reference. Pass a clone (see `cloneEdgeSelectorFilter`) if the
   * caller will keep mutating `filterValue`.
   *
   * @param {EdgeSelectorFilterState} state
   * @returns {void}
   */
  function setEdgeSelector(state) {
    Object.assign(edgeSelectorFilter, state);
  }

  return { edgeSelectorFilter, selectedEdges, setEdgeSelector };
}
