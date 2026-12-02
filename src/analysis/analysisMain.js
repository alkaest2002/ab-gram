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
import { createSnaNetwork } from "./sna/snaBase.js";
import { getMorenoEgoPlots } from "./moreno/plots/morenoPlots.js";

/**
 * Extract per-node metadata needed by the emphasis UI.
 *
 * Returns a plain array (structured-clone safe) so it survives the worker
 * boundary. Each entry carries the node id, whether it participates in at
 * least one mutual edge, its in- and out-degree, and the raw individual-level
 * scores from every metric table passed in.
 *
 * Tables share keys (`metrics`, `rawValuesById`), so they must not be spread
 * into one object. Columns are concatenated in argument order and zipped onto
 * the node by row index (`graph.nodes()` order, which matches member order).
 * A table without a `metrics` array is skipped: an edgeless dislikes graph
 * still gets Moreno scores, and degree fields still come from the graph.
 *
 * @param {import("graphology").DirectedGraph} graph
 * @param {...{ metrics?: string[], rawValuesById?: number[][] }} metricTables
 * @returns {Array<{id: string, hasMutualEdge: boolean, inDegree: number, outDegree: number} & Record<string, number>>}
 */
function computeNodeInfo(graph, ...metricTables) {
  const sources = metricTables.filter((table) => Array.isArray(table?.metrics));
  const nodeMetricNames = sources.flatMap((table) => table.metrics);
  return graph.nodes().map((node, nodeIndex) => {
    const nodeMetricValues = sources.flatMap((table) => table.rawValuesById?.[nodeIndex] ?? []);
    const nodeMetrics = Object.fromEntries(
      nodeMetricNames.map((name, i) => [name, nodeMetricValues[i]]),
    );
    let hasMutualEdge = false;
    graph.forEachOutEdge(node, (_edge, attrs) => {
      if (attrs.isMutual) hasMutualEdge = true;
    });
    return {
      id: node,
      inDegree: graph.inDegree(node),
      outDegree: graph.outDegree(node),
      hasMutualEdge,
      ...nodeMetrics,
    };
  });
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

  // Classify every directed preference edge into one of seven relationship types.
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
  const snaLikesPlots = getSnaPlot(snaLikesNetwork, "#0000FF");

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
    snaDislikesPlots = getSnaPlot(snaDislikesNetwork, "#FF0000");
  }

  // Zip each graph's SNA scores with Moreno scores. The tables stay separate:
  // a spread would overwrite `metrics` / `rawValuesById` and drop the SNA columns.
  const snaLikesNodeInfo = computeNodeInfo(
    snaLikesNetwork,
    snaLikesIndividualLevelMetrics,
    morenoIndividualLevelMetrics,
  );
  const snaDislikesNodeInfo = computeNodeInfo(
    snaDislikesNetwork,
    snaDislikesIndividualLevelMetrics,
    morenoIndividualLevelMetrics,
  );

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
