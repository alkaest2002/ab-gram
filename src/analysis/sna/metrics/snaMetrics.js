// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import * as np from "numpy-ts";
import { DECIMAL_PLACES } from "@/analysis/common/statsHelpers";
import { rankColumns } from "@/analysis/common/rankedScores.js";
import { getMetrics } from "@/analysis/common/metricsRegistry.js";
import * as groupMetrics from "./groupMetrics.js";
import * as individualMetrics from "./individualMetrics.js";

//////////////////////////////////////////////////////////////////////////////////////////
// METRIC DEFINITIONS
//////////////////////////////////////////////////////////////////////////////////////////

const GROUP_LEVEL_METRICS = getMetrics([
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
  "globalEfficiency",
]);
const GROUP_LEVEL_METRIC_KEYS = GROUP_LEVEL_METRICS.map((metric) => metric.id);

const INDIVIDUAL_LEVEL_METRICS = getMetrics([
  "inDegreeCentrality",
  "outDegreeCentrality",
  "degreeCentrality",
  "pageRank",
  "hitsAuthority",
  "hitsHub",
  "betweennessCentrality",
  "closenessCentrality",
  "closenessBroadcastCentrality",
  "bridgingCentrality",
  "localClustering",
  "burtConstraint",
  "coreNumber",
  "proximityToCentralNodes",
]);
const INDIVIDUAL_LEVEL_METRIC_KEYS = INDIVIDUAL_LEVEL_METRICS.map((metric) => metric.id);

/**
 * Compute the group-level metrics for a single preference graph.
 *
 * @param {import("graphology").DirectedGraph} graph - A preference graph built
 *   by `createSnaNetwork`.
 * @returns {import("numpy-ts").NDArray}
 *   A `1` x `GROUP_LEVEL_METRIC_KEYS.length` matrix holding, in column order, the
 *   group-level metrics. Entries can be `NaN` on degenerate graphs
 *   (`globalEfficiency` is `NaN` for fewer than two nodes).
 */
const computeGroupLevelMetrics = (graph) => {
  // Assemble the row. Each helper walks the graph on its own; this is not a
  // single traversal.
  const values = {
    numberOfNodes: groupMetrics.computeNumberOfNodes(graph),
    numberOfEdges: groupMetrics.computeNumberOfEdges(graph),
    numberOfMutualEdges: groupMetrics.computeNumberOfMutualEdges(graph),
    numberOfMutualPairs: groupMetrics.computeNumberOfMutualPairs(graph),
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
    globalEfficiency: groupMetrics.computeGlobalEfficiency(graph),
  };

  // Ensure the returned row is in the same order as `GROUP_LEVEL_METRIC_KEYS`.
  return np.array([GROUP_LEVEL_METRIC_KEYS.map((key) => values[key])], "float64");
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
 *   `INDIVIDUAL_LEVEL_METRIC_KEYS` order. Every entry is `NaN` when the graph
 *   has fewer than two nodes: individuals are not scored in such a group.
 */
const computeIndividualLevelMetrics = (graph) => {
  const nodes = graph.nodes();
  const size = nodes.length;

  // We do not score individuals in groups with fewer than two nodes.
  if (size < 2) return np.full([size, INDIVIDUAL_LEVEL_METRIC_KEYS.length], NaN, "float64");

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
  const burtConstraint = individualMetrics.computeBurtConstraint(graph);
  const coreNumber = individualMetrics.computeCoreNumber(graph);
  const proximityToCentralNodes = individualMetrics.computeProximityToCentralNodes(graph, [
    inDegreeCentrality,
    pageRank,
    hitsAuthority,
  ]);

  // Map metric keys to the corresponding node-level score objects.
  const metricsByNode = {
    inDegreeCentrality,
    outDegreeCentrality,
    degreeCentrality,
    pageRank,
    hitsAuthority,
    hitsHub,
    betweennessCentrality,
    closenessCentrality,
    closenessBroadcastCentrality,
    bridgingCentrality,
    localClustering,
    burtConstraint,
    coreNumber,
    proximityToCentralNodes,
  };

  // Stack every metric as a column, keeping the numpy array until export.
  const columns = INDIVIDUAL_LEVEL_METRIC_KEYS.map((key) => {
    const arr = np.array(
      nodes.map((node) => metricsByNode[key][node]),
      "float64",
    );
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
  const rankedValues = rankColumns(rawValues, GROUP_LEVEL_METRICS);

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
 *   `metrics`, columns by `ids`). In a graph with fewer than two nodes every
 *   raw score is `NaN`, and therefore so is every rank.
 */
export const getIndividualLevelMetrics = (graph) => {
  const nodes = graph.nodes();
  const rawValues = computeIndividualLevelMetrics(graph);
  const rankedValues = rankColumns(rawValues, INDIVIDUAL_LEVEL_METRICS);

  return {
    ids: nodes,
    metrics: [...INDIVIDUAL_LEVEL_METRIC_KEYS],
    rawValuesById: rawValues.tolist(),
    rawValuesByMetric: rawValues.T.tolist(),
    rankedValuesById: rankedValues.tolist(),
    rankedValuesByMetric: rankedValues.T.tolist(),
  };
};
