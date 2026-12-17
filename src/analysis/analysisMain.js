// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { createAdjacencyMatrices, getMemberIndices } from "./common/adjacencyMatrices.js";
import { getEdgeTypes } from "./edges/edgeTypes.js";
import {
  getGroupLevelMetrics as morGroupLevel,
  getIndividualLevelMetrics as morIndividualLevel,
} from "./moreno/metrics/morenoMetrics.js";
import {
  getGroupLevelMetrics as snaGroupLevel,
  getIndividualLevelMetrics as snaIndividualLevel,
} from "./sna/metrics/snaMetrics.js";
import { getSnaStructures } from "./sna/structures/snaStructures.js";
import { getSnaPlot } from "./sna/plots/snaPlots.js";
import { palette } from "@/utils/palette.js";
import { createSnaNetwork } from "./sna/snaBase.js";
import { getMorenoEgoPlots } from "./moreno/plots/morenoPlots.js";

/**
 * Extract per-node metadata needed by the emphasis UI.
 *
 * Returns a plain array (structured-clone safe) so it survives the worker
 * boundary. Each entry carries the node id, whether it participates in at
 * least one mutual edge, and its in- and out-degree, read from the graph and
 * left unprefixed. Metric scores and member counts are flattened onto the same
 * object, prefixed by source so the keys cannot collide: `sna_`, `moreno_`,
 * `edges_`, `structures_`.
 *
 * Tables share keys (`metrics`, `rawValuesById`), so they must not be spread
 * into one object. Columns are zipped onto the node by row index
 * (`graph.nodes()` order, which matches member order). A table without a
 * `metrics` array is skipped: an edgeless dislikes graph still gets Moreno
 * scores, and degree fields still come from the graph.
 *
 * Edge and structure counts are already keyed by member id. Each category
 * becomes two numbers (`edges_typeICount` / `edges_typeIShare`,
 * `structures_asymmetricDyadsCount` / `structures_asymmetricDyadsShare`, …).
 * A missing row spreads nothing, so an edgeless dislikes graph still gets edge
 * counts and no structure categories.
 *
 * @param {import("graphology").DirectedGraph} graph
 * @param {{
 *   sna?: { metrics?: string[], rawValuesById?: number[][] },
 *   moreno?: { metrics?: string[], rawValuesById?: number[][] },
 *   edges?: Record<string, Record<string, { count: number, share: number }>>,
 *   structures?: Record<string, Record<string, { count: number, share: number }>>,
 * }} [sources]
 * @returns {Array<{id: string, hasMutualEdge: boolean, inDegree: number, outDegree: number} & Record<string, number>>}
 */
function computeNodeInfo(graph, sources = {}) {
  // Metric tables, labeled by source. A table with no `metrics` array is
  // skipped, so an edgeless dislikes graph still receives Moreno scores without
  // inventing SNA columns.
  const metricSources = [
    ["sna", sources.sna],
    ["moreno", sources.moreno],
  ].filter(([, table]) => Array.isArray(table?.metrics));

  // Edge and structure counts, keyed by member id. A missing map spreads nothing.
  const { edges = {}, structures = {} } = sources;

  // One row per node, in `graph.nodes()` order (the same order as the tables).
  return graph.nodes().map((node, nodeIndex) => {
    // Zip this node's raw scores, prefixed by the table they came from.
    const nodeMetrics = Object.assign(
      {},
      ...metricSources.map(([prefix, table]) => prefixMetricRow(prefix, table, nodeIndex)),
    );

    // Mutual when any outgoing edge is reciprocated.
    let hasMutualEdge = false;
    graph.forEachOutEdge(node, (_edge, attrs) => {
      if (attrs.isMutual) hasMutualEdge = true;
    });

    return {
      // Graph fields stay unprefixed: the emphasis UI reads these directly.
      id: node,
      inDegree: graph.inDegree(node),
      outDegree: graph.outDegree(node),
      hasMutualEdge,
      ...nodeMetrics,
      // Flatten `{ count, share }` to scalars so the node stays a flat record.
      ...flattenMemberCounts("edges", edges[node]),
      ...flattenMemberCounts("structures", structures[node]),
    };
  });
}

/**
 * Zip one metric-table row onto prefixed scalar fields.
 *
 * `inDegreeCentrality` from the `sna` table becomes `sna_inDegreeCentrality`.
 * A short row leaves the missing columns `undefined` rather than shifting later ones.
 *
 * @param {string} prefix
 * @param {{ metrics: string[], rawValuesById?: number[][] }} table - `metrics`
 *   is required; `computeNodeInfo` filters out tables without it.
 * @param {number} nodeIndex
 * @returns {Record<string, number>}
 */
function prefixMetricRow(prefix, table, nodeIndex) {
  const values = table.rawValuesById?.[nodeIndex] ?? [];
  return Object.fromEntries(table.metrics.map((name, i) => [`${prefix}_${name}`, values[i]]));
}

/**
 * Turn one member's `{ count, share }` categories into prefixed scalar fields.
 *
 * `edges` + `typeI: { count: 1, share: 0.5 }` becomes
 * `edges_typeICount: 1, edges_typeIShare: 0.5`. A missing row yields no fields.
 *
 * @param {string} prefix
 * @param {Record<string, { count?: number, share?: number }> | undefined} counts
 * @returns {Record<string, number>}
 */
function flattenMemberCounts(prefix, counts = {}) {
  return Object.fromEntries(
    Object.entries(counts).flatMap(([category, value]) => [
      [`${prefix}_${category}Count`, value?.count ?? 0],
      [`${prefix}_${category}Share`, value?.share ?? 0],
    ]),
  );
}

/**
 * Run the full group analysis over a set of members.
 *
 * Worker entry point (`src/workers/reportWorker.js`). The likes and dislikes
 * matrices and directed graphs are built once and reused for edge
 * classification, Moreno indices and ego plots, and SNA metrics, structures
 * and plots. The graphs stay local: a graphology instance does not survive
 * `postMessage`, and every consumer already receives plots, metrics or node
 * info instead. Likes SNA always runs. Dislikes SNA is skipped when that
 * graph has no edges, but its per-node info is still returned.
 *
 * @param {import("./sna/snaBase.js").Member[]} members - The members of the
 *   group being analysed.
 * @returns {{
 *   edgeTypes: object,
 *   morenoGroupLevelMetrics: object,
 *   morenoIndividualLevelMetrics: object,
 *   morenoEgoGraphs: object[],
 *   snaLikesGroupLevelMetrics: object,
 *   snaDislikesGroupLevelMetrics: object,
 *   snaLikesStructures: object,
 *   snaDislikesStructures: object,
 *   snaLikesIndividualLevelMetrics: object,
 *   snaDislikesIndividualLevelMetrics: object,
 *   snaLikesPlots: object[],
 *   snaDislikesPlots: object[],
 *   snaLikesNodeInfo: Array<{id: string, hasMutualEdge: boolean, inDegree: number, outDegree: number} & Record<string, number>>,
 *   snaDislikesNodeInfo: Array<{id: string, hasMutualEdge: boolean, inDegree: number, outDegree: number} & Record<string, number>>,
 *   research?: {
 *     sociometricStatus: {
 *       impactThresholds: Array<{ strategy: string, thresholds: { low: number, high: number } }>,
 *     },
 *   },
 * }} The combined group analysis results. `research` is included only when
 *   `import.meta.env.DEV` is true; production results omit the field.
 */
export const getGroupAnalysis = (members) => {
  // Member ids in matrix row/column order, not a map of positions.
  const memberIndices = getMemberIndices(members);

  /////////////////////////////////////////////////////////////////////////////////////////
  // CREATE ADJACENCY MATRICES, EDGE TYPES AND DIRECTED GRAPHS
  /////////////////////////////////////////////////////////////////////////////////////////

  // Build the likes and dislikes adjacency matrices (rows/columns follow `members` order).
  const { adjLikes, adjDislikes } = createAdjacencyMatrices(members);

  // Classify every directed preference edge into one or two of seven relationship types.
  const edgeTypes = getEdgeTypes(adjLikes, adjDislikes, memberIndices);

  // Build the likes and dislikes directed graphs once. SNA and MORENO consume them.
  const snaLikesNetwork = createSnaNetwork(members, "likes");
  const snaDislikesNetwork = createSnaNetwork(members, "dislikes");

  /////////////////////////////////////////////////////////////////////////////////////////
  // MORENO
  /////////////////////////////////////////////////////////////////////////////////////////

  // Cohesion, conflict and reciprocity of the two preference matrices.
  const morenoGroupLevelMetrics = morGroupLevel(adjLikes, adjDislikes);

  // One row per member, aligned with `memberIndices`. Includes sociometric
  // status and the impact thresholds that produced it.
  const morenoIndividualLevelMetrics = morIndividualLevel(
    adjLikes,
    adjDislikes,
    memberIndices,
    members,
  );

  // Build one ego plot per member. The likes directed-paths map is computed
  // once inside `getMorenoEgoPlots` and reused across members (caching).
  const morenoEgoGraphs = getMorenoEgoPlots(members, snaLikesNetwork, snaDislikesNetwork);

  /////////////////////////////////////////////////////////////////////////////////////////
  // SNA
  /////////////////////////////////////////////////////////////////////////////////////////

  // Likes SNA always runs, even when nobody likes anyone. An edgeless graph
  // still has nodes, a plot and per-node info.
  const snaLikesGroupLevelMetrics = snaGroupLevel(snaLikesNetwork);
  const snaLikesStructures = getSnaStructures(snaLikesNetwork);
  const snaLikesIndividualLevelMetrics = snaIndividualLevel(snaLikesNetwork);
  // Rewrites each node's `x`/`y` on `snaLikesNetwork` (ForceAtlas2, in place)
  // before the plot and node info are read from it. The graph itself is not returned.
  const snaLikesPlots = getSnaPlot(snaLikesNetwork, palette.accent);

  // Initialize SNA metrics for the dislikes network.
  /** @type {ReturnType<typeof snaGroupLevel> | Record<string, never>} */
  let snaDislikesGroupLevelMetrics = {};
  /** @type {ReturnType<typeof getSnaStructures> | Record<string, never>} */
  let snaDislikesStructures = {};
  /** @type {ReturnType<typeof snaIndividualLevel> | Record<string, never>} */
  let snaDislikesIndividualLevelMetrics = {};
  /** @type {ReturnType<typeof getSnaPlot>} */
  let snaDislikesPlots = [];

  // `size` is the directed-edge count. With no dislike edges the metric,
  // structure and plot fields stay empty rather than describing a graph of
  // isolates. Node info is still collected so the emphasis UI can read every
  // member's in-degree, out-degree and mutual-edge flag.
  if (snaDislikesNetwork.size !== 0) {
    snaDislikesGroupLevelMetrics = snaGroupLevel(snaDislikesNetwork);
    snaDislikesStructures = getSnaStructures(snaDislikesNetwork);
    snaDislikesIndividualLevelMetrics = snaIndividualLevel(snaDislikesNetwork);
    // Same in-place layout rewrite as the likes plot above.
    snaDislikesPlots = getSnaPlot(snaDislikesNetwork, palette.reject);
  }

  // Zip each graph's SNA scores with Moreno scores. Sources stay separate and
  // are prefixed (`sna_`, `moreno_`, `edges_`, `structures_`) so a shared column
  // name cannot overwrite another. Edge types are not per graph, so both node
  // lists carry them. Structure counts follow the graph; an edgeless dislikes
  // graph has none.
  const snaLikesNodeInfo = computeNodeInfo(snaLikesNetwork, {
    sna: snaLikesIndividualLevelMetrics,
    moreno: morenoIndividualLevelMetrics,
    edges: edgeTypes.memberInEdges,
    structures: snaLikesStructures.memberInStructures,
  });
  const snaDislikesNodeInfo = computeNodeInfo(snaDislikesNetwork, {
    sna: snaDislikesIndividualLevelMetrics,
    moreno: morenoIndividualLevelMetrics,
    edges: edgeTypes.memberInEdges,
    structures: snaDislikesStructures.memberInStructures,
  });

  return {
    edgeTypes,
    morenoGroupLevelMetrics,
    morenoIndividualLevelMetrics,
    morenoEgoGraphs,
    snaLikesStructures,
    snaLikesGroupLevelMetrics,
    snaLikesIndividualLevelMetrics,
    snaLikesPlots,
    snaLikesNodeInfo,
    snaDislikesStructures,
    snaDislikesGroupLevelMetrics,
    snaDislikesIndividualLevelMetrics,
    snaDislikesPlots,
    snaDislikesNodeInfo,
    // Research metadata is debugging-only. Production builds omit the field so
    // the impact-classification thresholds never leave the worker response.
    // Vite statically replaces `import.meta.env.DEV`, so this object is dropped
    // from the production bundle.
    ...(import.meta.env.DEV
      ? {
          research: {
            sociometricStatus: {
              impactThresholds: morenoIndividualLevelMetrics.impactThresholds ?? [],
            },
          },
        }
      : {}),
  };
};
