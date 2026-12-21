// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useEdgeSelector — edge-selector state for the SNA plot.
 *
 * Scope: owning the committed edge-selector *intent* for a plot — `"all-on"`
 * (show both kinds), `"all-off"` (show neither), or `"custom"` (show the listed
 * kinds) — and deriving `selectedEdges`, the concrete `Set` of kinds to keep
 * visible, in one place from that intent. `setEdgeSelect` replaces the intent
 * with a snapshot (assigned by reference; pass `cloneEdgeSelectFilter` output
 * if the caller keeps mutating its copy). The pure helpers
 * `resolveSelectedEdges` and `cloneEdgeSelectFilter` are exported separately
 * for use without the reactive state.
 *
 * Out of scope: applying the selection to the DOM (see `useSvgHighlight`), the
 * filter-editing UI and its uncommitted draft state, and deciding which SVG
 * edge is reciprocal or single.
 */

import { computed, reactive } from "vue";

/** The two edge kinds a plot can show or hide. */
export const EDGE_TYPES = Object.freeze(["reciprocal", "single"]);

/**
 * Edge-selector intent for a plot.
 *
 * `typeOfFilter` is one of:
 * - `"all-on"` — show both kinds (`"reciprocal"` and `"single"`). `filterValue`
 *   is `null` and ignored.
 * - `"all-off"` — show neither. `filterValue` is `null` and ignored.
 * - `"custom"` — show only the kinds listed in `filterValue`.
 *
 * `filterValue` is the custom payload and is read only when `typeOfFilter` is
 * `"custom"`. The other two modes always store `null`.
 *
 * @typedef {"reciprocal"|"single"} EdgeKind
 * @typedef {"all-on"|"all-off"|"custom"} EdgeSelectFilter
 * @typedef {{ typeOfFilter: "all-on" | "all-off", filterValue: null }
 *   | { typeOfFilter: "custom", filterValue: EdgeKind[] }} EdgeSelectFilterState
 */

/**
 * Resolve the set of edge kinds to keep visible for a filter intent.
 *
 * - `"all-on"`: show both kinds. `filterValue` is ignored.
 * - `"all-off"`: show neither. `filterValue` is ignored.
 * - `"custom"`: show the kinds in `filterValue`.
 *
 * @param {EdgeSelectFilterState} filter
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
      return new Set(EDGE_TYPES);
  }
}

/**
 * Return a plain copy of a filter intent (fresh array for `"custom"`), safe to
 * pass across component boundaries.
 *
 * @param {EdgeSelectFilterState} filter
 * @returns {EdgeSelectFilterState}
 */
export function cloneEdgeSelectFilter(filter) {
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
 *   edgeSelectFilter: EdgeSelectFilterState,
 *   selectedEdges: import("vue").ComputedRef<Set<EdgeKind>>,
 *   setEdgeSelect: (state: EdgeSelectFilterState) => void,
 * }}
 */
export function useEdgeSelector() {
  /**
   * Committed edge-selector intent. Starts as `"all-on"` (both kinds).
   *
   * `typeOfFilter`: `"all-on"` | `"all-off"` | `"custom"`.
   * `filterValue` stays `null` until a `"custom"` selection is committed; only
   * that mode reads it (the edge kinds to keep visible).
   *
   * @type {EdgeSelectFilterState}
   */
  const edgeSelectFilter = reactive({
    typeOfFilter: "all-on",
    filterValue: null,
  });

  /** Edge kinds to keep visible — derived from the filter intent. */
  const selectedEdges = computed(() => resolveSelectedEdges(edgeSelectFilter));

  /**
   * Replace the edge-selector intent with a snapshot.
   *
   * Assigned by reference. Pass a clone (see `cloneEdgeSelectFilter`) if the
   * caller will keep mutating `filterValue`.
   *
   * @param {EdgeSelectFilterState} state
   * @returns {void}
   */
  function setEdgeSelect(state) {
    Object.assign(edgeSelectFilter, state);
  }

  return { edgeSelectFilter, selectedEdges, setEdgeSelect };
}
