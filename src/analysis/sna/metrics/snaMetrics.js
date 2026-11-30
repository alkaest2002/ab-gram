// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import * as np from "numpy-ts";
import { computeRankedScores } from "@/analysis/common/rankedScores";
import { DECIMAL_PLACES } from "@/analysis/common/statsHelpers";
import {
  computeNumberOfNodes,
  computeNumberOfEdges,
  computeNumberOfMutualEdges,
  computeMinOutDegree,
  computeQ1OutDegree,
  computeMedianOutDegree,
  computeQ3OutDegree,
  computeMaxOutDegree,
  computeIQROutDegree,
  computeMinInDegree,
  computeQ1InDegree,
  computeMedianInDegree,
  computeQ3InDegree,
  computeMaxInDegree,
  computeIQRInDegree,
  computeNetworkDensity,
  computeNetworkCentralization,
  computeNetworkReciprocity,
  computeNetworkTransitivity,
  computeNetworkFragmentation,
} from "./groupMetrics.js";
import {
  computeInDegreeCentrality,
  computeOutDegreeCentrality,
  computeDegreeCentrality,
  computeClosenessCentrality,
  computeBroadcastClosenessCentrality,
  computeBetweennessCentrality,
  computePageRank,
  computeHits,
  computeValenteFujimotoBridging,
  computeCoreNumber,
  computeLocalClustering,
} from "./individualMetrics.js";

//////////////////////////////////////////////////////////////////////////////////////////
// GROUP LEVEL METRICS
//////////////////////////////////////////////////////////////////////////////////////////

/*
SNA GROUP LEVEL METRICS (in exported column order)
- "numberOfNodes":         Number of members in the group.
- "numberOfEdges":         Number of directed preference edges.
- "numberOfMutualEdges":   Number of reciprocated directed edges (two per mutual pair).
- "numberOfMutualPairs":   Number of member pairs with preferences in both directions, counted once per pair.
- "minOutDegree":          Minimum out-degree across members.
- "Q1OutDegree":           First quartile (Q1) of out-degrees.
- "medianOutDegree":       Median out-degree across members.
- "Q3OutDegree":           Third quartile (Q3) of out-degrees.
- "maxOutDegree":          Maximum out-degree across members.
- "IQROutDegree":          Interquartile range of out-degrees.
- "minInDegree":           Minimum in-degree across members.
- "Q1InDegree":            First quartile (Q1) of in-degrees.
- "medianInDegree":        Median in-degree across members.
- "Q3InDegree":            Third quartile (Q3) of in-degrees.
- "maxInDegree":           Maximum in-degree across members.
- "IQRInDegree":           Interquartile range of in-degrees.
- "networkDensity":        Proportion of possible edges that exist.
- "networkCentralization": Concentration of in-degree around the top node.
- "networkReciprocity":    Proportion of edges that are reciprocated.
- "networkTransitivity":   Global clustering coefficient.
- "networkFragmentation":  Proportion of node pairs in different weakly connected components.
 */
const GROUP_LEVEL_METRIC_KEYS = [
  "numberOfNodes",
  "numberOfEdges",
  "numberOfMutualEdges",
  "numberOfMutualPairs",
  "minOutDegree",
  "Q1OutDegree",
  "medianOutDegree",
  "Q3OutDegree",
  "maxOutDegree",
  "IQROutDegree",
  "minInDegree",
  "Q1InDegree",
  "medianInDegree",
  "Q3InDegree",
  "maxInDegree",
  "IQRInDegree",
  "networkDensity",
  "networkCentralization",
  "networkReciprocity",
  "networkTransitivity",
  "networkFragmentation",
];

/**
 * Compute the group-level metrics for a single preference graph.
 *
 * Returns node, edge and mutual-pair counts, then out-degree and in-degree
 * summaries, followed by network-wide measures in `GROUP_LEVEL_METRIC_KEYS` order.
 *
 * @param {import("graphology").DirectedGraph} graph - A preference graph built
 *   by `createSnaNetwork`.
 * @returns {import("numpy-ts").NDArray}
 *   A `1` x `GROUP_LEVEL_METRIC_KEYS.length` matrix holding, in column order, the
 *   group-level metrics.
 */
const computeGroupLevelMetrics = (graph) => {
  const mutualEdges = computeNumberOfMutualEdges(graph);
  return np.array([
    [
      computeNumberOfNodes(graph),
      computeNumberOfEdges(graph),
      mutualEdges,
      mutualEdges / 2,
      computeMinOutDegree(graph),
      computeQ1OutDegree(graph),
      computeMedianOutDegree(graph),
      computeQ3OutDegree(graph),
      computeMaxOutDegree(graph),
      computeIQROutDegree(graph),
      computeMinInDegree(graph),
      computeQ1InDegree(graph),
      computeMedianInDegree(graph),
      computeQ3InDegree(graph),
      computeMaxInDegree(graph),
      computeIQRInDegree(graph),
      computeNetworkDensity(graph),
      computeNetworkCentralization(graph),
      computeNetworkReciprocity(graph),
      computeNetworkTransitivity(graph),
      computeNetworkFragmentation(graph),
    ],
  ]);
};

//////////////////////////////////////////////////////////////////////////////////////////
// INDIVIDUAL LEVEL METRICS
//////////////////////////////////////////////////////////////////////////////////////////

const INDIVIDUAL_LEVEL_METRIC_KEYS = [
  "inDegreeCentrality",
  "outDegreeCentrality",
  "degreeCentrality",
  "PageRank",
  "hitsAuthority",
  "hitsHub",
  "betweennessCentrality",
  "closenessCentrality",
  "closenessBroadcastCentrality",
  "bridgingCentrality",
  "coreNumber",
  "localClustering",
];

/**
 * Compute individual-level SNA metrics for every node in a preference graph.
 *
 * @param {import("graphology").DirectedGraph} graph - A preference graph built
 *   by `createSnaNetwork`.
 * @returns {import("numpy-ts").NDArray}
 *   A `size` x `INDIVIDUAL_LEVEL_METRIC_KEYS.length` matrix. Rows are nodes
 *   (aligned with `graph.nodes()` order) and columns are the metrics in
 *   `INDIVIDUAL_LEVEL_METRIC_KEYS` order.
 */
const computeIndividualLevelMetrics = (graph) => {
  const nodes = graph.nodes();
  const size = nodes.length;

  // graphology-metrics' centrality routines assume at least two nodes: degree
  // centrality divides by `order - 1`, and pagerank/hits fail to converge on a
  // single-node (or empty) graph. Degenerate groups have no structural
  // centralities, so report a zero row per node (or no rows at all) instead.
  if (size < 2) {
    if (!size) return np.empty([0, INDIVIDUAL_LEVEL_METRIC_KEYS.length]);
    return np.array([
      INDIVIDUAL_LEVEL_METRIC_KEYS.map((key) => (key === "localClustering" ? NaN : 0)),
    ]);
  }

  // HITS is computed once and split into its two scores (authority and hub).
  const hitsResult = computeHits(graph);

  // Compute individual-level metrics for each node.
  const metricByNode = {
    inDegreeCentrality: computeInDegreeCentrality(graph),
    outDegreeCentrality: computeOutDegreeCentrality(graph),
    degreeCentrality: computeDegreeCentrality(graph),
    PageRank: computePageRank(graph),
    hitsAuthority: hitsResult.authorities,
    hitsHub: hitsResult.hubs,
    betweennessCentrality: computeBetweennessCentrality(graph),
    closenessCentrality: computeClosenessCentrality(graph),
    closenessBroadcastCentrality: computeBroadcastClosenessCentrality(graph),
    bridgingCentrality: computeValenteFujimotoBridging(graph),
    coreNumber: computeCoreNumber(graph),
    localClustering: computeLocalClustering(graph),
  };

  // Stack every metric as a column, keeping the numpy array until export.
  const columns = INDIVIDUAL_LEVEL_METRIC_KEYS.map((key) => {
    const arr = np.array(nodes.map((node) => metricByNode[key][node]));
    return arr.round(DECIMAL_PLACES);
  });

  return np.column_stack(columns);
};

//////////////////////////////////////////////////////////////////////////////////////////
// EXPORTS
//////////////////////////////////////////////////////////////////////////////////////////

/**
 * Compute the SNA group-level metrics for a single preference graph and return
 * them as a plain object mirroring a pandas DataFrame.
 *
 * The group is represented by one directed graph, so the result has exactly
 * one row (labelled by the graph's preference type) and one column per metric.
 *
 * @param {import("graphology").DirectedGraph} graph - A preference graph built
 *   by `createSnaNetwork` (tagged with its `typeOfPreference`).
 * @returns {{
 *   ids: string[],
 *   metrics: string[],
 *   rawValuesById: number[][],
 *   rawValuesByMetric: number[][],
 *   rankedValuesById: number[][],
 *   rankedValuesByMetric: number[][],
 * }}
 *   `ids` is the single preference-type label (the graph's `typeOfPreference`
 *   attribute) and `metrics` is the metric name per column (in
 *   `GROUP_LEVEL_METRIC_KEYS` order). `rawValuesById` and `rankedValuesById`
 *   hold the raw and ranked scores with rows indexed by `ids` and columns by
 *   `metrics`; `rawValuesByMetric` and `rankedValuesByMetric` hold the same data
 *   transposed (rows indexed by `metrics`, columns by `ids`).
 */
export const getGroupLevelMetrics = (graph) => {
  const rawValues = computeGroupLevelMetrics(graph);
  const rankedValues = computeRankedScores(rawValues);

  return {
    ids: [graph.getAttribute("typeOfPreference")],
    metrics: [...GROUP_LEVEL_METRIC_KEYS],
    rawValuesById: rawValues.tolist(),
    rawValuesByMetric: rawValues.T.tolist(),
    rankedValuesById: rankedValues.tolist(),
    rankedValuesByMetric: rankedValues.T.tolist(),
  };
};

/**
 * Compute individual-level SNA metrics for every node in a preference graph
 * and return them as a plain object mirroring a pandas DataFrame.
 *
 * @param {import("graphology").DirectedGraph} graph - A preference graph built
 *   by `createSnaNetwork`.
 * @returns {{
 *   ids: string[],
 *   metrics: string[],
 *   rawValuesById: number[][],
 *   rawValuesByMetric: number[][],
 *   rankedValuesById: number[][],
 *   rankedValuesByMetric: number[][],
 * }}
 *   `ids` is the member id per row (in `graph.nodes()` order) and `metrics` is
 *   the metric name per column (in `INDIVIDUAL_LEVEL_METRIC_KEYS` order).
 *   `rawValuesById[i][j]` and `rankedValuesById[i][j]` hold the raw and ranked
 *   score of member `ids[i]` for metric `metrics[j]`. `rawValuesByMetric` and
 *   `rankedValuesByMetric` hold the same data transposed (rows indexed by
 *   `metrics`, columns by `ids`).
 */
export const getIndividualLevelMetrics = (graph) => {
  const nodes = graph.nodes();
  const rawValues = computeIndividualLevelMetrics(graph);
  const rankedValues = computeRankedScores(rawValues);

  return {
    ids: nodes,
    metrics: [...INDIVIDUAL_LEVEL_METRIC_KEYS],
    rawValuesById: rawValues.tolist(),
    rawValuesByMetric: rawValues.T.tolist(),
    rankedValuesById: rankedValues.tolist(),
    rankedValuesByMetric: rankedValues.T.tolist(),
  };
};
