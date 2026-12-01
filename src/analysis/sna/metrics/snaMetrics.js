// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import * as np from "numpy-ts";
import { DECIMAL_PLACES, rankMetricColumns } from "@/analysis/common/statsHelpers";
import * as groupMetrics from "./groupMetrics.js";
import * as individualMetrics from "./individualMetrics.js";

//////////////////////////////////////////////////////////////////////////////////////////
// METRIC DEFINITIONS
//////////////////////////////////////////////////////////////////////////////////////////

/*
For both metric sets, position is the 1-based export column, independent of declaration order.
Rank 1 goes to the highest value for descending metrics and the lowest for ascending metrics.

Group metric definitions:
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
const GROUP_LEVEL_METRICS = {
  numberOfNodes: { position: 1, rankOrder: "descending" },
  numberOfEdges: { position: 2, rankOrder: "descending" },
  numberOfMutualEdges: { position: 3, rankOrder: "descending" },
  numberOfMutualPairs: { position: 4, rankOrder: "descending" },
  minOutDegree: { position: 5, rankOrder: "descending" },
  Q1OutDegree: { position: 6, rankOrder: "descending" },
  medianOutDegree: { position: 7, rankOrder: "descending" },
  Q3OutDegree: { position: 8, rankOrder: "descending" },
  maxOutDegree: { position: 9, rankOrder: "descending" },
  IQROutDegree: { position: 10, rankOrder: "descending" },
  minInDegree: { position: 11, rankOrder: "descending" },
  Q1InDegree: { position: 12, rankOrder: "descending" },
  medianInDegree: { position: 13, rankOrder: "descending" },
  Q3InDegree: { position: 14, rankOrder: "descending" },
  maxInDegree: { position: 15, rankOrder: "descending" },
  IQRInDegree: { position: 16, rankOrder: "descending" },
  networkDensity: { position: 17, rankOrder: "descending" },
  networkCentralization: { position: 18, rankOrder: "descending" },
  networkReciprocity: { position: 19, rankOrder: "descending" },
  networkTransitivity: { position: 20, rankOrder: "descending" },
  networkFragmentation: { position: 21, rankOrder: "descending" },
};
const GROUP_LEVEL_METRIC_KEYS = Object.keys(GROUP_LEVEL_METRICS).sort(
  (a, b) => GROUP_LEVEL_METRICS[a].position - GROUP_LEVEL_METRICS[b].position,
);

const INDIVIDUAL_LEVEL_METRICS = {
  inDegreeCentrality: { position: 1, rankOrder: "descending" },
  outDegreeCentrality: { position: 2, rankOrder: "descending" },
  degreeCentrality: { position: 3, rankOrder: "descending" },
  PageRank: { position: 4, rankOrder: "descending" },
  hitsAuthority: { position: 5, rankOrder: "descending" },
  hitsHub: { position: 6, rankOrder: "descending" },
  betweennessCentrality: { position: 7, rankOrder: "descending" },
  closenessCentrality: { position: 8, rankOrder: "descending" },
  closenessBroadcastCentrality: { position: 9, rankOrder: "descending" },
  bridgingCentrality: { position: 10, rankOrder: "descending" },
  localClustering: { position: 11, rankOrder: "descending" },
  coreNumber: { position: 12, rankOrder: "descending" },
  proximityToCentralNodes: { position: 13, rankOrder: "ascending" },
};
const INDIVIDUAL_LEVEL_METRIC_KEYS = Object.keys(INDIVIDUAL_LEVEL_METRICS).sort(
  (a, b) => INDIVIDUAL_LEVEL_METRICS[a].position - INDIVIDUAL_LEVEL_METRICS[b].position,
);

/**
 * Compute the group-level metrics for a single preference graph.
 *

 * @param {import("graphology").DirectedGraph} graph - A preference graph built
 *   by `createSnaNetwork`.
 * @returns {import("numpy-ts").NDArray}
 *   A `1` x `GROUP_LEVEL_METRIC_KEYS.length` matrix holding, in column order, the
 *   group-level metrics.
 */
const computeGroupLevelMetrics = (graph) => {
  const mutualEdges = groupMetrics.computeNumberOfMutualEdges(graph);
  const values = {
    numberOfNodes: groupMetrics.computeNumberOfNodes(graph),
    numberOfEdges: groupMetrics.computeNumberOfEdges(graph),
    numberOfMutualEdges: mutualEdges,
    numberOfMutualPairs: mutualEdges / 2,
    minOutDegree: groupMetrics.computeMinOutDegree(graph),
    Q1OutDegree: groupMetrics.computeQ1OutDegree(graph),
    medianOutDegree: groupMetrics.computeMedianOutDegree(graph),
    Q3OutDegree: groupMetrics.computeQ3OutDegree(graph),
    maxOutDegree: groupMetrics.computeMaxOutDegree(graph),
    IQROutDegree: groupMetrics.computeIQROutDegree(graph),
    minInDegree: groupMetrics.computeMinInDegree(graph),
    Q1InDegree: groupMetrics.computeQ1InDegree(graph),
    medianInDegree: groupMetrics.computeMedianInDegree(graph),
    Q3InDegree: groupMetrics.computeQ3InDegree(graph),
    maxInDegree: groupMetrics.computeMaxInDegree(graph),
    IQRInDegree: groupMetrics.computeIQRInDegree(graph),
    networkDensity: groupMetrics.computeNetworkDensity(graph),
    networkCentralization: groupMetrics.computeNetworkCentralization(graph),
    networkReciprocity: groupMetrics.computeNetworkReciprocity(graph),
    networkTransitivity: groupMetrics.computeNetworkTransitivity(graph),
    networkFragmentation: groupMetrics.computeNetworkFragmentation(graph),
  };
  return np.array([GROUP_LEVEL_METRIC_KEYS.map((key) => values[key])]);
};

//////////////////////////////////////////////////////////////////////////////////////////
// INDIVIDUAL LEVEL METRICS
//////////////////////////////////////////////////////////////////////////////////////////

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

  // We do not score individuals in groups with fewer than two nodes.
  if (size < 2) return np.full([size, INDIVIDUAL_LEVEL_METRIC_KEYS.length], NaN);

  // HITS is computed once and split into its two scores (authority and hub).
  const { authorities: hitsAuthority, hubs: hitsHub } = individualMetrics.computeHits(graph);

  // Compute individual-level metrics for each node.
  const inDegreeCentrality = individualMetrics.computeInDegreeCentrality(graph);
  const outDegreeCentrality = individualMetrics.computeOutDegreeCentrality(graph);
  const degreeCentrality = individualMetrics.computeDegreeCentrality(graph);
  const pageRank = individualMetrics.computePageRank(graph);
  const betweennessCentrality = individualMetrics.computeBetweennessCentrality(graph);
  const closenessCentrality = individualMetrics.computeClosenessCentrality(graph);
  const closenessBroadcastCentrality = individualMetrics.computeBroadcastClosenessCentrality(graph);
  const bridgingCentrality = individualMetrics.computeValenteFujimotoBridging(graph);
  const localClustering = individualMetrics.computeLocalClustering(graph);
  const coreNumber = individualMetrics.computeCoreNumber(graph);

  // Map metric keys to the corresponding node-level score objects.
  const metricByNode = {
    inDegreeCentrality,
    outDegreeCentrality,
    degreeCentrality,
    PageRank: pageRank,
    hitsAuthority,
    hitsHub,
    betweennessCentrality,
    closenessCentrality,
    closenessBroadcastCentrality,
    bridgingCentrality,
    localClustering,
    coreNumber,
    proximityToCentralNodes: individualMetrics.computeProximityToCentralNodes(graph, [
      degreeCentrality,
      pageRank,
      hitsAuthority,
    ]),
  };

  // Stack every metric as a column, keeping the numpy array until export.
  const columns = INDIVIDUAL_LEVEL_METRIC_KEYS.map((key) => {
    const arr = np.array(nodes.map((node) => metricByNode[key][node]));
    return arr.round(DECIMAL_PLACES);
  });

  // Stack the columns into a single 2D array, with rows as nodes and columns as metrics.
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
  const rankedValues = rankMetricColumns(rawValues, GROUP_LEVEL_METRIC_KEYS, GROUP_LEVEL_METRICS);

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
  const rankedValues = rankMetricColumns(
    rawValues,
    INDIVIDUAL_LEVEL_METRIC_KEYS,
    INDIVIDUAL_LEVEL_METRICS,
  );

  return {
    ids: nodes,
    metrics: [...INDIVIDUAL_LEVEL_METRIC_KEYS],
    rawValuesById: rawValues.tolist(),
    rawValuesByMetric: rawValues.T.tolist(),
    rankedValuesById: rankedValues.tolist(),
    rankedValuesByMetric: rankedValues.T.tolist(),
  };
};
