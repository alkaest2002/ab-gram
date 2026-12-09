// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import * as np from "numpy-ts";
import { MAX_MEMBERS_COUNT } from "@/utils/group/validationHelpers.js";
import { getMetrics } from "@/analysis/common/metricsRegistry.js";
import * as groupMetrics from "./groupMetrics.js";
import * as individualMetrics from "./individualMetrics.js";
import { computeSociometricStatus } from "./sociometricStatus/sociometricStatus.js";
import { rankColumns } from "@/analysis/common/rankedScores.js";

//////////////////////////////////////////////////////////////////////////////////////////
// METRIC DEFINITIONS
//////////////////////////////////////////////////////////////////////////////////////////

const GROUP_METRICS = getMetrics([
  "cohesion",
  "cohesionTypeII",
  "conflict",
  "conflictTypeII",
  "positiveReciprocity",
  "negativeReciprocity",
]);
const GROUP_LEVEL_METRIC_KEYS = GROUP_METRICS.map((metric) => metric.id);

const INDIVIDUAL_METRICS = getMetrics([
  "rp",
  "rr",
  "gp",
  "gr",
  "mp",
  "mr",
  "im",
  "bl",
  "ei",
  "or",
  "ai",
  "ii",
  "ss",
  "bns",
  "mls",
]);
const INDIVIDUAL_LEVEL_METRIC_KEYS = INDIVIDUAL_METRICS.map((metric) => metric.id);

/**
 * Compute one row of Moreno group metrics in `GROUP_LEVEL_METRIC_KEYS` order.
 *
 * @param {import("numpy-ts").NDArray} adjLikes - Likes adjacency matrix.
 * @param {import("numpy-ts").NDArray} adjDislikes - Dislikes adjacency matrix.
 * @returns {import("numpy-ts").NDArray} A `1` x `GROUP_LEVEL_METRIC_KEYS.length` row.
 */
const computeMorenoGroupLevelMetrics = (adjLikes, adjDislikes) => {
  const values = {
    cohesion: groupMetrics.computeCohesion(adjLikes),
    cohesionTypeII: groupMetrics.computeCohesionTypeII(adjLikes),
    conflict: groupMetrics.computeConflict(adjDislikes),
    conflictTypeII: groupMetrics.computeConflictTypeII(adjDislikes),
    positiveReciprocity: groupMetrics.computePositiveReciprocity(adjLikes),
    negativeReciprocity: groupMetrics.computeNegativeReciprocity(adjDislikes),
  };

  // Ensure the returned row is in the same order as `GROUP_LEVEL_METRIC_KEYS`.
  return np.array([GROUP_LEVEL_METRIC_KEYS.map((key) => values[key])], "float64");
};

/**
 * Compute Moreno's sociometric indices for every member.
 *
 * `adjLikes` is the "likes" adjacency matrix and `adjDislikes` the "dislikes"
 * one, both following the `members` ordering produced by
 * `createAdjacencyMatrices`, so `matrix[i][j] === 1` means member `i` chose
 * member `j`.
 *
 * @param {import("numpy-ts").NDArray} adjLikes - Likes adjacency matrix.
 * @param {import("numpy-ts").NDArray} adjDislikes - Dislikes adjacency matrix.
 * @param {Array<{ id: string, likes?: string[], dislikes?: string[] }>} members - All members, in matrix row/column order, used for the order-weighted bonus/malus scores.
 * @returns {{
 *   rawValues: import("numpy-ts").NDArray,
 *   impactThresholds: Array<{ strategy: string, thresholds: { low: number, high: number } }>,
 * }}
 *   `rawValues` is a `size` x `INDIVIDUAL_LEVEL_METRIC_KEYS.length` matrix.
 *   Rows are members (aligned with the matrix row/column order) and columns are
 *   the metrics in `INDIVIDUAL_LEVEL_METRIC_KEYS` order. `impactThresholds` is
 *   the impact-classification thresholds each strategy proposed.
 */
const computeIndividualLevelMetrics = (adjLikes, adjDislikes, members) => {
  const size = adjLikes.shape[0];
  if (size === 0) {
    return {
      rawValues: np.empty([0, INDIVIDUAL_LEVEL_METRIC_KEYS.length], "float64"),
      impactThresholds: [],
    };
  }

  const rp = individualMetrics.computeReceivedPositive(adjLikes);
  const rr = individualMetrics.computeReceivedNegative(adjDislikes);
  const gp = individualMetrics.computeGivenPositive(adjLikes);
  const gr = individualMetrics.computeGivenNegative(adjDislikes);
  const mp = individualMetrics.computeMutualPositive(adjLikes);
  const mr = individualMetrics.computeMutualNegative(adjDislikes);
  const im = individualMetrics.computeImpact(rp, rr);
  const bl = individualMetrics.computeBalance(rp, rr);
  const ei = individualMetrics.computeExpressivity(gp, gr);
  const or = individualMetrics.computeOrientation(gp, gr);
  const ai = individualMetrics.computeAffiliation(bl, or);
  const ii = individualMetrics.computeInfluence(rp, mp);
  const { status: ss, impactThresholds } = computeSociometricStatus(rp, rr, ei, im);

  // Bonus/malus depend on the order of the preference lists, which the 0/1
  // adjacency matrices do not retain, so they are derived from `members`.
  const bns = individualMetrics.computeReceivedPreferenceScore(members, "likes", MAX_MEMBERS_COUNT);
  const mls = individualMetrics.computeReceivedPreferenceScore(
    members,
    "dislikes",
    MAX_MEMBERS_COUNT,
  );

  const values = { rp, rr, gp, gr, mp, mr, im, bl, ei, or, ai, ii, ss, bns, mls };
  return {
    rawValues: np.column_stack(INDIVIDUAL_LEVEL_METRIC_KEYS.map((key) => values[key])),
    impactThresholds,
  };
};

//////////////////////////////////////////////////////////////////////////////////////////
// EXPORTS
//////////////////////////////////////////////////////////////////////////////////////////

/**
 * Compute Moreno's group-level sociometric metrics and return them as a
 * plain object mirroring a pandas DataFrame.
 *
 * This mirrors `getIndividualLevelMetrics`, but the group is a single
 * observation: there is exactly one row (the group) and one column per metric
 * in `GROUP_LEVEL_METRIC_KEYS`.
 *
 * @param {import("numpy-ts").NDArray} adjLikes - Likes adjacency matrix, where
 *   `adjLikes[i][j] === 1` means member `i` likes member `j`.
 * @param {import("numpy-ts").NDArray} adjDislikes - Dislikes adjacency matrix, where
 *   `adjDislikes[i][j] === 1` means member `i` dislikes member `j`.
 * @returns {{
 *   ids: string[],
 *   metrics: string[],
 *   rawValuesById: number[][],
 *   rawValuesByMetric: number[][],
 *   rankedValuesById: number[][],
 *   rankedValuesByMetric: number[][],
 * }}
 *   `ids` is `["group"]` and `metrics` is the metric name per column (in
 *   `GROUP_LEVEL_METRIC_KEYS` order). `rawValuesById` and `rankedValuesById`
 *   hold the raw and ranked scores with rows indexed by `ids` and columns by
 *   `metrics`; `rawValuesByMetric` and `rankedValuesByMetric` hold the same data
 *   transposed (rows indexed by `metrics`, columns by `ids`).
 */
export const getGroupLevelMetrics = (adjLikes, adjDislikes) => {
  const rawValues = computeMorenoGroupLevelMetrics(adjLikes, adjDislikes);
  const rankedValues = rankColumns(rawValues, GROUP_METRICS);

  return {
    ids: ["group"],
    metrics: [...GROUP_LEVEL_METRIC_KEYS],
    rawValuesById: rawValues.tolist(),
    rankedValuesById: rankedValues.tolist(),
    rawValuesByMetric: rawValues.T.tolist(),
    rankedValuesByMetric: rankedValues.T.tolist(),
  };
};

/**
 * Compute Moreno's classic sociometric indices and return them as a plain
 * object mirroring a pandas DataFrame.
 *
 * This is the module's entry point for individual-level indices: it receives
 * the already-built adjacency matrices, computes the indices, and converts the
 * resulting NDArray to plain data only at this final boundary.
 *
 * @param {import("numpy-ts").NDArray} adjLikes - Likes adjacency matrix, where
 *   `adjLikes[i][j] === 1` means member `i` likes member `j`.
 * @param {import("numpy-ts").NDArray} adjDislikes - Dislikes adjacency matrix, where
 *   `adjDislikes[i][j] === 1` means member `i` dislikes member `j`.
 * @param {string[]} memberIndices - Member ids aligned with the matrix row/column
 *   order.
 * @param {Array<{ id: string, likes?: string[], dislikes?: string[] }>} members - All members, in the same order as `memberIndices`, used for the order-weighted bonus/malus scores.
 * @returns {{
 *   ids: string[],
 *   metrics: string[],
 *   rawValuesById: number[][],
 *   rawValuesByMetric: number[][],
 *   rankedValuesById: number[][],
 *   rankedValuesByMetric: number[][],
 *   impactThresholds: Array<{ strategy: string, thresholds: { low: number, high: number } }>,
 * }}
 *   `ids` is the member id per row (the `memberIndices` argument) and `metrics`
 *   is the metric name per column (in `INDIVIDUAL_LEVEL_METRIC_KEYS` order).
 *   `rawValuesById[i][j]` and `rankedValuesById[i][j]` hold the raw and ranked
 *   score of member `ids[i]` for metric `metrics[j]`. `rawValuesByMetric` and
 *   `rankedValuesByMetric` hold the same data transposed (rows indexed by
 *   `metrics`, columns by `ids`). `impactThresholds` is the impact-classification
 *   threshold each strategy proposed, for research/debugging.
 */
export const getIndividualLevelMetrics = (adjLikes, adjDislikes, memberIndices, members) => {
  const { rawValues, impactThresholds } = computeIndividualLevelMetrics(
    adjLikes,
    adjDislikes,
    members,
  );
  const rankedValues = rankColumns(rawValues, INDIVIDUAL_METRICS);

  return {
    ids: memberIndices,
    metrics: [...INDIVIDUAL_LEVEL_METRIC_KEYS],
    rawValuesById: rawValues.tolist(),
    rankedValuesById: rankedValues.tolist(),
    rawValuesByMetric: rawValues.T.tolist(),
    rankedValuesByMetric: rankedValues.T.tolist(),
    impactThresholds,
  };
};
