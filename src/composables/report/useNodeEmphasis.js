// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useNodeEmphasis — emphasis-filter state for the SNA plot.
 *
 * Scope: owning the committed emphasis *intent* for a plot — `"all-on"` (dim
 * nothing), `"all-off"` (dim everything), or `"custom"` (dim the listed node
 * ids) — and deriving `dimmedNodes`, the concrete `Set` of ids to dim, in one
 * place from that intent plus the report store's node metadata. `setEmphasis`
 * replaces the intent with a snapshot (assigned by reference; pass
 * `cloneEmphasisFilter` output if the caller keeps mutating its copy). The
 * pure helpers `resolveDimmedNodes` and `cloneEmphasisFilter` are exported
 * separately for use without the reactive state.
 *
 * Out of scope: applying the dimming to the DOM (see `useSvgHighlight`), the
 * filter-editing UI and its uncommitted draft state, and computing the node
 * metadata itself.
 */

import { computed, reactive } from "vue";

/**
 * @typedef {"all-on"|"all-off"|"custom"} EmphasisFilter
 * @typedef {{ typeOfFilter: "all-on" | "all-off", filterValue: null }
 *   | { typeOfFilter: "custom", filterValue: string[] }} EmphasisFilterState
 */

/**
 * Resolve the set of node ids to dim for a filter intent.
 *
 * - `"all-on"`: dim nothing.
 * - `"all-off"`: dim every node.
 * - `"custom"`: dim the explicitly listed nodes.
 *
 * @param {Array<{id: string, inDegree: number}>} nodeInfo
 * @param {EmphasisFilterState} filter
 * @returns {Set<string>}
 */
export function resolveDimmedNodes(nodeInfo, filter) {
  switch (filter.typeOfFilter) {
    case "all-off":
      return new Set(nodeInfo.map((n) => n.id));
    case "custom":
      return new Set(filter.filterValue ?? []);
    case "all-on":
    default:
      return new Set();
  }
}

/**
 * Return a plain copy of a filter intent (fresh array for `"custom"`), safe to
 * pass across component boundaries.
 *
 * @param {EmphasisFilterState} filter
 * @returns {EmphasisFilterState}
 */
export function cloneEmphasisFilter(filter) {
  return {
    typeOfFilter: filter.typeOfFilter,
    filterValue: Array.isArray(filter.filterValue) ? [...filter.filterValue] : filter.filterValue,
  };
}

// ── Stateful composable ──────────────────────────────────────────────────────

/**
 * Reactive emphasis state for the committed SNA plot configuration.
 *
 * Owns the emphasis filter intent and derives `dimmedNodes` (the nodes to dim)
 * in a single place.
 *
 * @param {import("vue").Ref<Array<{id: string, hasMutualEdge: boolean, inDegree: number, outDegree: number}>>} nodeInfo
 *   Reactive array of per-node metadata (from the report store).
 * @returns {{
 *   emphasisFilter: EmphasisFilterState,
 *   dimmedNodes: import("vue").ComputedRef<Set<string>>,
 *   setEmphasis: (state: EmphasisFilterState) => void,
 * }}
 */
export function useNodeEmphasis(nodeInfo) {
  /** @type {EmphasisFilterState} The emphasis filter intent of the plot configuration. */
  const emphasisFilter = reactive({
    typeOfFilter: "all-on",
    filterValue: null,
  });

  /** Nodes to dim — derived from the filter intent and node metadata. */
  const dimmedNodes = computed(() => resolveDimmedNodes(nodeInfo.value, emphasisFilter));

  /**
   * Replace the emphasis filter intent with a snapshot.
   *
   * Assigned by reference. Pass a clone (see `cloneEmphasisFilter`) if the
   * caller will keep mutating `filterValue`.
   *
   * @param {EmphasisFilterState} state
   * @returns {void}
   */
  function setEmphasis(state) {
    Object.assign(emphasisFilter, state);
  }

  return { emphasisFilter, dimmedNodes, setEmphasis };
}
