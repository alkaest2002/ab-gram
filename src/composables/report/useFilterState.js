// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useFilterState — filter intent for SNA plot selectors.
 *
 * Scope: the committed filter intent for emphasize, colorize, and edge
 * selection. `type` picks which one. That fixes whether it selects nodes or
 * edges, the starting mode, and the universe the selection is drawn from. A filter is
 * a mode plus an optional list: `"all-on"` selects the whole universe,
 * `"all-off"` selects nothing, `"custom"` selects the listed ids.
 * `setFilterState` replaces the intent by reference; pass `cloneFilterState`
 * output if the caller keeps mutating its copy. `resolveFilterSelection` is the
 * same resolution for a draft that this composable does not own.
 *
 * Out of scope: applying the selection to the DOM (see `useSvgHighlight`), the
 * filter-editing UI, and computing the node metadata itself.
 */

import { computed, reactive } from "vue";

/** The two edge types a plot can show or hide. */
export const EDGE_TYPES = Object.freeze(["reciprocal", "single"]);

/**
 * Filter intent. `filterValue` is read only when `typeOfFilter` is `"custom"`.
 *
 * @typedef {"emphasize"|"colorize"|"edges"} PlotFilterType
 * @typedef {"all-on"|"all-off"|"custom"} FilterMode
 * @typedef {"node"|"edge"} FilterType
 * @typedef {{ typeOfFilter: "all-on" | "all-off", filterValue: null }
 *   | { typeOfFilter: "custom", filterValue: string[] }} FilterState
 */

/**
 * Per-type defaults. Node filters select from `nodeInfo`; edges select from
 * `EDGE_TYPES`. Unknown modes fall back to `initial`.
 *
 * @type {Record<PlotFilterType, { typeOfFilter: FilterType, initial: Exclude<FilterMode, "custom"> }>}
 */
const FILTERS = {
  emphasize: { typeOfFilter: "node", initial: "all-on" },
  colorize: { typeOfFilter: "node", initial: "all-off" },
  edges: { typeOfFilter: "edge", initial: "all-on" },
};

/**
 * Ids a filter can select: node ids, or the two edge types.
 *
 * @param {PlotFilterType} typeOfFilter
 * @param {Array<{id: string}>} [nodeInfo]
 * @returns {string[]}
 */
function filterUniverse(typeOfFilter, nodeInfo = []) {
  return typeOfFilter === "edges" ? [...EDGE_TYPES] : nodeInfo.map((node) => node.id);
}

/**
 * Resolve the selected ids for a filter intent.
 *
 * @param {PlotFilterType} typeOfFilter
 * @param {FilterState} filter
 * @param {Array<{id: string}>} [nodeInfo]
 * @returns {Set<string>}
 */
export function resolveFilterSelection(typeOfFilter, filter, nodeInfo = []) {
  const { initial } = FILTERS[typeOfFilter];
  switch (filter.typeOfFilter) {
    case "all-off":
      return new Set();
    case "custom":
      return new Set(filter.filterValue ?? []);
    case "all-on":
      return new Set(filterUniverse(typeOfFilter, nodeInfo));
    default:
      return initial === "all-off" ? new Set() : new Set(filterUniverse(typeOfFilter, nodeInfo));
  }
}

/**
 * Plain copy of a filter intent (fresh array for `"custom"`).
 *
 * @param {FilterState} filter
 * @returns {FilterState}
 */
export function cloneFilterState(filter) {
  return {
    typeOfFilter: filter.typeOfFilter,
    filterValue: Array.isArray(filter.filterValue) ? [...filter.filterValue] : filter.filterValue,
  };
}

/**
 * Reactive filter intent plus the `Set` it selects.
 *
 * `nodeInfo` is required for `"emphasize"` and `"colorize"`, ignored for
 * `"edges"`.
 *
 * @param {PlotFilterType} type
 * @param {import("vue").Ref<Array<{id: string}>>} [nodeInfo]
 * @returns {{
 *   typeOfFilter: FilterType,
 *   filterState: FilterState,
 *   selected: import("vue").ComputedRef<Set<string>>,
 *   setFilterState: (state: FilterState) => void,
 * }}
 */
export function useFilterState(type, nodeInfo) {
  const { typeOfFilter, initial } = FILTERS[type];

  /** @type {FilterState} */
  const filterState = reactive({
    typeOfFilter: initial,
    filterValue: null,
  });

  const selected = computed(() => resolveFilterSelection(type, filterState, nodeInfo?.value));

  /**
   * Replace the filter intent with a snapshot. Assigned by reference.
   *
   * @param {FilterState} state
   * @returns {void}
   */
  function setFilterState(state) {
    Object.assign(filterState, state);
  }

  return { typeOfFilter, filterState, selected, setFilterState };
}
