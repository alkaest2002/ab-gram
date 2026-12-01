// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import * as np from "numpy-ts";
import { rankMetricColumns } from "@/analysis/common/statsHelpers";
import { MAX_MEMBERS_COUNT } from "@/utils/group/validationHelpers.js";
import * as groupMetrics from "./groupMetrics.js";
import * as individualMetrics from "./individualMetrics.js";
import { computeSociometricStatus } from "./sociometricStatus/sociometricStatus.js";

//////////////////////////////////////////////////////////////////////////////////////////
// METRIC DEFINITIONS
//////////////////////////////////////////////////////////////////////////////////////////

/*
Position is the 1-based export column for both metric sets. Rank 1 goes to the
highest raw value for descending metrics and the lowest for ascending metrics.

MORENO GROUP LEVEL METRICS
- "cohesion":            Group cohesion index, type I (mutual like pairs / total possible pairs)
- "cohesionTypeII":      Group cohesion index, type II (mutual like edges / total likes)
- "conflict":            Group conflict index, type I (mutual dislike pairs / total possible pairs)
- "conflictTypeII":      Group conflict index, type II (mutual dislike edges / total dislikes)
- "positiveReciprocity": Positive reciprocity index (mutual like pairs / total likes)
- "negativeReciprocity": Negative reciprocity index (mutual dislike pairs / total dislikes)
 */
const GROUP_METRICS = {
  cohesion: { position: 1, rankOrder: "descending" },
  cohesionTypeII: { position: 2, rankOrder: "descending" },
  conflict: { position: 3, rankOrder: "descending" },
  conflictTypeII: { position: 4, rankOrder: "descending" },
  positiveReciprocity: { position: 5, rankOrder: "descending" },
  negativeReciprocity: { position: 6, rankOrder: "descending" },
};

/*
MORENO INDIVIDUAL LEVEL METRICS
- "rp": Received positive nominations (in-degree from likes adjacency matrix)
- "rr": Received negative nominations (in-degree from dislikes adjacency matrix)
- "gp": Given positive nominations (out-degree likes adjacency matrix)
- "gr": Given negative nominations (out-degree from dislikes adjacency matrix)
- "mp": Mutual positive connections (bidirectional positive edges)
- "mr": Mutual negative connections (bidirectional negative edges)
- "im": Impact index (rp + rr)
- "bl": Balance index (rp - rr)
- "ei": Expressivity index (gp + gr)
- "or": Orientation index (gp - gr)
- "ai": Affiliation index (bl + or)
- "ii": Influence index (rp + mp)
- "ss": Sociometric status (codes 0-8, see `computeSociometricStatus`)
- "bns": Bonus, the order-weighted received likes (`individualMetrics.computeReceivedPreferenceScore`)
- "mls": Malus, the order-weighted received dislikes (`individualMetrics.computeReceivedPreferenceScore`)
*/
const INDIVIDUAL_METRICS = {
  rp: { position: 1, rankOrder: "descending" },
  rr: { position: 2, rankOrder: "descending" },
  gp: { position: 3, rankOrder: "descending" },
  gr: { position: 4, rankOrder: "descending" },
  mp: { position: 5, rankOrder: "descending" },
  mr: { position: 6, rankOrder: "descending" },
  im: { position: 7, rankOrder: "descending" },
  bl: { position: 8, rankOrder: "descending" },
  ei: { position: 9, rankOrder: "descending" },
  or: { position: 10, rankOrder: "descending" },
  ai: { position: 11, rankOrder: "descending" },
  ii: { position: 12, rankOrder: "descending" },
  ss: { position: 13, rankOrder: "descending" },
  bns: { position: 14, rankOrder: "descending" },
  mls: { position: 15, rankOrder: "descending" },
};

const orderedKeys = (definitions) =>
  Object.keys(definitions).sort((a, b) => definitions[a].position - definitions[b].position);
const GROUP_LEVEL_METRIC_KEYS = orderedKeys(GROUP_METRICS);
const INDIVIDUAL_LEVEL_METRIC_KEYS = orderedKeys(INDIVIDUAL_METRICS);

/** Compute one row of group metrics in configured export order. */
const computeMorenoGroupLevelMetrics = (adjLikes, adjDislikes) => {
  const values = {
    cohesion: groupMetrics.computeCohesion(adjLikes),
    cohesionTypeII: groupMetrics.computeCohesionTypeII(adjLikes),
    conflict: groupMetrics.computeConflict(adjDislikes),
    conflictTypeII: groupMetrics.computeConflictTypeII(adjDislikes),
    positiveReciprocity: groupMetrics.computePositiveReciprocity(adjLikes),
    negativeReciprocity: groupMetrics.computeNegativeReciprocity(adjDislikes),
  };
  return np.array([GROUP_LEVEL_METRIC_KEYS.map((key) => values[key])]);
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
      rawValues: np.empty([0, INDIVIDUAL_LEVEL_METRIC_KEYS.length]),
      impactThresholds: [],
    };
  }

  // Received nominations: column sums (how many members chose me).
  const rp = individualMetrics.computeReceivedPositive(adjLikes);
  const rr = individualMetrics.computeReceivedNegative(adjDislikes);

  // Given nominations: row sums (how many members I chose).
  const gp = individualMetrics.computeGivenPositive(adjLikes);
  const gr = individualMetrics.computeGivenNegative(adjDislikes);

  // Mutual connections: A[i][j] && A[j][i] === elementwise A * A^T.
  const mp = individualMetrics.computeMutualPositive(adjLikes);
  const mr = individualMetrics.computeMutualNegative(adjDislikes);

  // Derived indices.
  const impact = individualMetrics.computeImpact(rp, rr);
  const balance = individualMetrics.computeBalance(rp, rr);
  const expressivity = individualMetrics.computeExpressivity(gp, gr);
  const orientation = individualMetrics.computeOrientation(gp, gr);
  const affiliation = individualMetrics.computeAffiliation(balance, orientation);
  const influence = individualMetrics.computeInfluence(rp, mp);
  const { status: sociometricStatus, impactThresholds } = computeSociometricStatus(
    rp,
    rr,
    expressivity,
    impact,
  );

  // Bonus/malus depend on the order of the preference lists, which the 0/1
  // adjacency matrices do not retain, so they are derived from `members`.
  const bonus = individualMetrics.computeReceivedPreferenceScore(
    members,
    "likes",
    MAX_MEMBERS_COUNT,
  );
  const malus = individualMetrics.computeReceivedPreferenceScore(
    members,
    "dislikes",
    MAX_MEMBERS_COUNT,
  );

  const values = {
    rp,
    rr,
    gp,
    gr,
    mp,
    mr,
    im: impact,
    bl: balance,
    ei: expressivity,
    or: orientation,
    ai: affiliation,
    ii: influence,
    ss: sociometricStatus,
    bns: bonus,
    mls: malus,
  };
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
  const rankedValues = rankMetricColumns(rawValues, GROUP_LEVEL_METRIC_KEYS, GROUP_METRICS);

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
  const rankedValues = rankMetricColumns(
    rawValues,
    INDIVIDUAL_LEVEL_METRIC_KEYS,
    INDIVIDUAL_METRICS,
  );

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
