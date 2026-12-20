// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * Group analysis entry point, called from `src/workers/reportWorker.js`.
 *
 * One roster becomes two parallel representations, built independently from the
 * same preference lists (self-nominations and unknown ids dropped in both).
 * Moreno indices read the matrices. Ego plots and every SNA step read the
 * graphs. The graphs stay inside `getGroupAnalysis`: a graphology instance does
 * not survive `postMessage`, so the worker returns plots, metric tables and flat
 * node records instead.
 *
 *   members
 *     |
 *     +-- adjacency matrices (adjLikes, adjDislikes)
 *     |     +-- edge types (six relationship types)
 *     |     +-- Moreno group metrics
 *     |     +-- Moreno individual metrics
 *     |
 *     +-- directed graphs (likes, dislikes; stay local)
 *           +-- ego plots (both graphs; reachability map cached once)
 *           +-- SNA group metrics
 *           +-- SNA structures
 *           +-- SNA individual metrics
 *           +-- SNA plots (ForceAtlas2 rewrites each node's x/y in place)
 *
 *   into computeNodeInfo, run once per graph:
 *     graph              -> id, inDegree, outDegree, hasMutualEdge
 *     memberInEdges      -> edges_*        (shared; not per graph)
 *     Moreno individuals -> moreno_*
 *     SNA individuals    -> sna_*          (empty when that graph was skipped)
 *     memberInStructures -> structures_*   (empty when that graph was skipped)
 *
 *   analysisRegistry.js         catalog only; this file does not import it
 *   id, source, rankDirection --+-- SNA / Moreno facades: column order, then rankColumns
 *                               +-- report pages: labels and page order via getMetrics
 *
 * Likes SNA always runs, even on a graph of isolates. Dislikes SNA (metrics,
 * structures, plots) is skipped when that graph has no edges; its node info is
 * still returned, with empty SNA and structure fields and the shared edge counts.
 *
 * The registry does not run a computation. Every metric, edge type and structure
 * this module exports is frozen there under the id its producing module emits
 * (`source`: moreno | sna | edges | structures). The SNA and Moreno facades ask
 * `getMetrics` for their column list, stack values in that id order, and hand the
 * same records to `rankColumns`, which reads `rankDirection`. Edge types and
 * structures do not consult it; their category keys are those same ids, so a
 * report page can name and order them without this module knowing the page exists.
 * Catalog order is neither computation order nor page order: a page that needs
 * its own sequence passes ids.
 *
 * The prefixes on each node (`sna_inDegreeCentrality`, `edges_typeICount`,
 * `structures_cliquesShare`, …) are that `source` plus the catalogued id.
 * `{ count, share }` is a projection of a catalogued category, not a row of its own.
 */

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
import { getSnaStructures } from "./structures/snaStructures.js";
import { getSnaPlot } from "./sna/plots/snaPlots.js";
import { palette } from "@/utils/palette.js";
import { createSnaNetwork } from "./sna/snaBase.js";
import { getMorenoEgoPlots } from "./moreno/plots/morenoPlots.js";

/**
 * Extract per-node metadata needed by the emphasis UI.
 *
 * Returns a plain array (structured-clone safe) so it survives the worker
 * boundary. Each entry carries the node id, its in- and out-degree, and whether
 * any of its outgoing edges is reciprocated. Those four are read from the graph
 * and left unprefixed; the emphasis UI reads them directly. Metric scores and
 * member counts are flattened onto the same object, prefixed by source so the
 * keys cannot collide: `sna_`, `moreno_`, `edges_`, `structures_`.
 *
 * Tables share keys (`metrics`, `rawValuesById`), so they must not be spread
 * into one object. Columns are zipped onto the node by row index.
 * `createSnaNetwork` inserts nodes in `members` order and the metric tables use
 * the same order, so `graph.nodes()[i]` is row `i`. A table without a `metrics`
 * array is skipped: the empty dislikes metric object adds no SNA columns, and
 * the degree fields still come from the graph.
 *
 * Edge and structure counts are already keyed by member id. Each category
 * becomes two numbers (`edges_typeICount` / `edges_typeIShare`,
 * `structures_asymmetricDyadsCount` / `structures_asymmetricDyadsShare`, …).
 * A missing row spreads nothing. Edge counts are not per graph, so an edgeless
 * dislikes graph still gets them; with no structure map it gets no structure
 * categories.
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
  // Only tables that actually have columns. The empty dislikes metric object
  // is dropped here, so it cannot invent SNA fields or crowd out Moreno.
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

    // Outgoing only. `isMutual` is set on both directions, so this is every
    // reciprocated nomination this node made.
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
 * Pipeline and the registry contract are documented at the top of this file.
 * Likes and dislikes are analysed separately and returned side by side. Dislikes
 * metrics, structures and plots are empty objects or an empty plot list when that
 * graph has no edges; its node info is still present. `research` is included only
 * when `import.meta.env.DEV` is true.
 *
 * @param {import("./sna/snaBase.js").Member[]} members - The members of the
 *   group being analysed.
 * @returns {{
 *   edgeTypes: object,
 *   morenoGroupLevelMetrics: object,
 *   morenoIndividualLevelMetrics: object,
 *   morenoEgoGraphs: object[],
 *   snaLikesStructures: object,
 *   snaLikesGroupLevelMetrics: object,
 *   snaLikesIndividualLevelMetrics: object,
 *   snaLikesPlots: object[],
 *   snaLikesNodeInfo: Array<{id: string, hasMutualEdge: boolean, inDegree: number, outDegree: number} & Record<string, number>>,
 *   snaDislikesStructures: object,
 *   snaDislikesGroupLevelMetrics: object,
 *   snaDislikesIndividualLevelMetrics: object,
 *   snaDislikesPlots: object[],
 *   snaDislikesNodeInfo: Array<{id: string, hasMutualEdge: boolean, inDegree: number, outDegree: number} & Record<string, number>>,
 *   research?: {
 *     sociometricStatus: {
 *       impactThresholds: Array<{ strategy: string, thresholds: { low: number, high: number } }>,
 *     },
 *   },
 * }} Combined group analysis, in the order the object is built. Production
 *   results omit `research`.
 */
export const getGroupAnalysis = (members) => {
  // Member ids in matrix row/column order, not a map of positions.
  const memberIndices = getMemberIndices(members);

  /////////////////////////////////////////////////////////////////////////////////////////
  // CREATE ADJACENCY MATRICES, EDGE TYPES AND DIRECTED GRAPHS
  /////////////////////////////////////////////////////////////////////////////////////////

  // Build the likes and dislikes adjacency matrices (rows/columns follow `members` order).
  const { adjLikes, adjDislikes } = createAdjacencyMatrices(members);

  // Classify every directed preference edge into one or two of six relationship types.
  const edgeTypes = getEdgeTypes(adjLikes, adjDislikes, memberIndices);

  // Built once. Ego plots and every SNA step below read these; Moreno indices do not.
  const snaLikesNetwork = createSnaNetwork(members, "likes");
  const snaDislikesNetwork = createSnaNetwork(members, "dislikes");

  /////////////////////////////////////////////////////////////////////////////////////////
  // MORENO
  /////////////////////////////////////////////////////////////////////////////////////////

  // Cohesion, conflict and reciprocity of the two preference matrices.
  const morenoGroupLevelMetrics = morGroupLevel(adjLikes, adjDislikes);

  // One row per member, aligned with `memberIndices`, including sociometric
  // status. `impactThresholds` is a sibling of that table, not a column.
  const morenoIndividualLevelMetrics = morIndividualLevel(
    adjLikes,
    adjDislikes,
    memberIndices,
    members,
  );

  // One ego plot per member. `getMorenoEgoPlots` computes the likes/dislikes
  // reachability map once and reuses it across members.
  const morenoEgoGraphs = getMorenoEgoPlots(members, snaLikesNetwork, snaDislikesNetwork);

  /////////////////////////////////////////////////////////////////////////////////////////
  // SNA
  /////////////////////////////////////////////////////////////////////////////////////////

  // Likes SNA always runs, even when nobody likes anyone. An edgeless likes
  // graph still has nodes, a plot and per-node info. Dislikes does not: see below.
  const snaLikesGroupLevelMetrics = snaGroupLevel(snaLikesNetwork);
  const snaLikesStructures = getSnaStructures(snaLikesNetwork);
  const snaLikesIndividualLevelMetrics = snaIndividualLevel(snaLikesNetwork);
  // ForceAtlas2 rewrites each node's `x`/`y` in place, then the plot is read off
  // those coordinates. Node info does not use them. The graph itself is not returned.
  const snaLikesPlots = getSnaPlot(snaLikesNetwork, palette.accent);

  // Empty until the edge check below. No dislike edges must not look analysed.
  /** @type {ReturnType<typeof snaGroupLevel> | Record<string, never>} */
  let snaDislikesGroupLevelMetrics = {};
  /** @type {ReturnType<typeof getSnaStructures> | Record<string, never>} */
  let snaDislikesStructures = {};
  /** @type {ReturnType<typeof snaIndividualLevel> | Record<string, never>} */
  let snaDislikesIndividualLevelMetrics = {};
  /** @type {ReturnType<typeof getSnaPlot>} */
  let snaDislikesPlots = [];

  // `size` is the directed-edge count. Unlike likes, a dislikes graph with no
  // edges keeps the metric, structure and plot fields empty rather than
  // describing a graph of isolates. Node info is still collected so the emphasis
  // UI can read every member's in-degree, out-degree and mutual-edge flag.
  if (snaDislikesNetwork.size !== 0) {
    snaDislikesGroupLevelMetrics = snaGroupLevel(snaDislikesNetwork);
    snaDislikesStructures = getSnaStructures(snaDislikesNetwork);
    snaDislikesIndividualLevelMetrics = snaIndividualLevel(snaDislikesNetwork);
    // Same in-place `x`/`y` rewrite as the likes plot above.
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
