// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useNodeColorize — colorize-filter state for the SNA plot.
 *
 * Scope: owning the committed colorize *intent* for a plot — `"all-off"`
 * (color nothing), `"all-on"` (color every node), or `"custom"` (color the
 * listed node ids) — and deriving `colorizedNodes`, the concrete `Set` of ids to
 * recolor, in one place from that intent plus the report store's node
 * metadata. `setColorize` replaces the intent with a snapshot (assigned by
 * reference; pass `cloneColorizeFilter` output if the caller keeps mutating
 * its copy). The pure helpers `resolveColorizedNodes` and `cloneColorizeFilter`
 * are exported separately for use without the reactive state.
 *
 * Out of scope: applying the coloring to the DOM (see `useSvgHighlight`), the
 * filter-editing UI and its uncommitted draft state, and computing the node
 * metadata itself.
 */

import { computed, reactive } from "vue";

/**
 * @typedef {"all-on"|"all-off"|"custom"} ColorizeFilter
 * @typedef {{ typeOfFilter: "all-on" | "all-off", filterValue: null }
 *   | { typeOfFilter: "custom", filterValue: string[] }} ColorizeFilterState
 */

/**
 * Resolve the set of node ids to recolor for a filter intent.
 *
 * - `"all-off"`: color nothing.
 * - `"all-on"`: color every node.
 * - `"custom"`: color the explicitly listed nodes.
 *
 * @param {Array<{id: string}>} nodeInfo
 * @param {ColorizeFilterState} filter
 * @returns {Set<string>}
 */
export function resolveColorizedNodes(nodeInfo, filter) {
  switch (filter.typeOfFilter) {
    case "all-on":
      return new Set(nodeInfo.map((n) => n.id));
    case "custom":
      return new Set(filter.filterValue ?? []);
    case "all-off":
    default:
      return new Set();
  }
}

/**
 * Return a plain copy of a filter intent (fresh array for `"custom"`), safe to
 * pass across component boundaries.
 *
 * @param {ColorizeFilterState} filter
 * @returns {ColorizeFilterState}
 */
export function cloneColorizeFilter(filter) {
  return {
    typeOfFilter: filter.typeOfFilter,
    filterValue: Array.isArray(filter.filterValue) ? [...filter.filterValue] : filter.filterValue,
  };
}

// ── Stateful composable ──────────────────────────────────────────────────────

/**
 * Reactive colorize state for the committed SNA plot configuration.
 *
 * Owns the colorize filter intent and derives `colorizedNodes` (the nodes to
 * recolor) in a single place.
 *
 * @param {import("vue").Ref<Array<{id: string}>>} nodeInfo
 *   Reactive array of per-node metadata (from the report store).
 * @returns {{
 *   colorizeFilter: ColorizeFilterState,
 *   colorizedNodes: import("vue").ComputedRef<Set<string>>,
 *   setColorize: (state: ColorizeFilterState) => void,
 * }}
 */
export function useNodeColorize(nodeInfo) {
  /** @type {ColorizeFilterState} The colorize filter intent of the plot configuration. */
  const colorizeFilter = reactive({
    typeOfFilter: "all-off",
    filterValue: null,
  });

  /** Nodes to recolor — derived from the filter intent and node metadata. */
  const colorizedNodes = computed(() => resolveColorizedNodes(nodeInfo.value, colorizeFilter));

  /**
   * Replace the colorize filter intent with a snapshot.
   *
   * Assigned by reference. Pass a clone (see `cloneColorizeFilter`) if the
   * caller will keep mutating `filterValue`.
   *
   * @param {ColorizeFilterState} state
   * @returns {void}
   */
  function setColorize(state) {
    Object.assign(colorizeFilter, state);
  }

  return { colorizeFilter, colorizedNodes, setColorize };
}
