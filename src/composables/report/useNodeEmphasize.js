// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useNodeEmphasize — emphasize-filter state for the SNA plot.
 *
 * Scope: owning the committed emphasize *intent* for a plot — `"all-on"`
 * (emphasize every node), `"all-off"` (emphasize none), or `"custom"` (emphasize
 * the listed node ids) — and deriving `emphasizedNodes`, the concrete `Set` of
 * ids to keep emphasized, in one place from that intent plus the report store's
 * node metadata. `setEmphasize` replaces the intent with a snapshot (assigned
 * by reference; pass `cloneEmphasizeFilter` output if the caller keeps mutating
 * its copy). The pure helpers `resolveEmphasizedNodes` and
 * `cloneEmphasizeFilter` are exported separately for use without the reactive
 * state.
 *
 * Out of scope: deciding which of those nodes are dimmed once color is also
 * applied (see `useSvgHighlight`), the filter-editing UI and its uncommitted
 * draft state, and computing the node metadata itself.
 */

import { computed, reactive } from "vue";

/**
 * Emphasize intent for a plot.
 *
 * `typeOfFilter` is one of:
 * - `"all-on"` — emphasize every node. `filterValue` is `null` and ignored.
 * - `"all-off"` — emphasize none. `filterValue` is `null` and ignored.
 * - `"custom"` — emphasize only the node ids listed in `filterValue`.
 *
 * `filterValue` is the custom payload and is read only when `typeOfFilter` is
 * `"custom"`. The other two modes always store `null`.
 *
 * @typedef {"all-on"|"all-off"|"custom"} EmphasizeFilter
 * @typedef {{ typeOfFilter: "all-on" | "all-off", filterValue: null }
 *   | { typeOfFilter: "custom", filterValue: string[] }} EmphasizeFilterState
 */

/**
 * Resolve the set of node ids to keep emphasized for a filter intent.
 *
 * - `"all-on"`: emphasize every node. `filterValue` is ignored.
 * - `"all-off"`: emphasize none. `filterValue` is ignored.
 * - `"custom"`: emphasize the node ids in `filterValue`.
 *
 * @param {Array<{id: string}>} nodeInfo
 * @param {EmphasizeFilterState} filter
 * @returns {Set<string>}
 */
export function resolveEmphasizedNodes(nodeInfo, filter) {
  switch (filter.typeOfFilter) {
    case "all-off":
      return new Set();
    case "custom":
      return new Set(filter.filterValue ?? []);
    case "all-on":
    default:
      return new Set(nodeInfo.map((n) => n.id));
  }
}

/**
 * Return a plain copy of a filter intent (fresh array for `"custom"`), safe to
 * pass across component boundaries.
 *
 * @param {EmphasizeFilterState} filter
 * @returns {EmphasizeFilterState}
 */
export function cloneEmphasizeFilter(filter) {
  return {
    typeOfFilter: filter.typeOfFilter,
    filterValue: Array.isArray(filter.filterValue) ? [...filter.filterValue] : filter.filterValue,
  };
}

// ── Stateful composable ──────────────────────────────────────────────────────

/**
 * Reactive emphasize state for the committed SNA plot configuration.
 *
 * Owns the emphasize filter intent and derives `emphasizedNodes` (the nodes to
 * keep emphasized) in a single place.
 *
 * @param {import("vue").Ref<Array<{id: string}>>} nodeInfo
 *   Reactive array of per-node metadata (from the report store).
 * @returns {{
 *   emphasizeFilter: EmphasizeFilterState,
 *   emphasizedNodes: import("vue").ComputedRef<Set<string>>,
 *   setEmphasize: (state: EmphasizeFilterState) => void,
 * }}
 */
export function useNodeEmphasize(nodeInfo) {
  /**
   * Committed emphasize intent. Starts as `"all-on"` (every node).
   *
   * `typeOfFilter`: `"all-on"` | `"all-off"` | `"custom"`.
   * `filterValue` stays `null` until a `"custom"` selection is committed; only
   * that mode reads it (the node ids to emphasize).
   *
   * @type {EmphasizeFilterState}
   */
  const emphasizeFilter = reactive({
    typeOfFilter: "all-on",
    filterValue: null,
  });

  /** Nodes to keep emphasized — derived from the filter intent and node metadata. */
  const emphasizedNodes = computed(() => resolveEmphasizedNodes(nodeInfo.value, emphasizeFilter));

  /**
   * Replace the emphasize filter intent with a snapshot.
   *
   * Assigned by reference. Pass a clone (see `cloneEmphasizeFilter`) if the
   * caller will keep mutating `filterValue`.
   *
   * @param {EmphasizeFilterState} state
   * @returns {void}
   */
  function setEmphasize(state) {
    Object.assign(emphasizeFilter, state);
  }

  return { emphasizeFilter, emphasizedNodes, setEmphasize };
}
