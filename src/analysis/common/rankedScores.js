// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import * as np from "numpy-ts";

/**
 * Rank a single 1-D column.
 *
 * NaN scores remain unranked (NaN in the output) and do not consume a dense
 * rank.
 *
 * @param {import("numpy-ts").NDArrayCore} column - 1-D array whose elements
 *   are ranked.
 * @param {boolean} higherRawScoreIsBetter - When true, higher raw scores
 *   receive better (lower-numbered) ranks; otherwise lower raw scores do.
 * @returns {import("numpy-ts").NDArray} 1-based dense ranks for `column`.
 */
const rankColumn = (column, higherRawScoreIsBetter) => {
  const columnScores = column.copy();
  const missingScoreMask = columnScores.isnan();
  const nonMissingScores = np.extract(missingScoreMask.logical_not(), columnScores);
  const sortedUniqueScores = np.unique(nonMissingScores);
  // `searchsorted` gives the 0-based ascending rank of each score. A descending
  // rank counts from the top (`size - index`); an ascending rank is 1-based
  // (`index + 1`). The index NaN would occupy is discarded below.
  const insertionIndices = sortedUniqueScores.searchsorted(columnScores).astype("float64");
  const denseRanks = higherRawScoreIsBetter
    ? insertionIndices.negative().add(sortedUniqueScores.size)
    : insertionIndices.add(1);
  return np.where(missingScoreMask, NaN, denseRanks);
};

/**
 * Rank each metric column independently.
 *
 * `metricRecords[i].rankDirection` selects how column `i` is ranked: `"desc"`
 * gives the highest raw score rank 1, `"asc"` the reverse, and `null` leaves
 * the column unranked. Ties share a rank without gaps; NaN stays unranked.
 *
 * @param {import("numpy-ts").NDArray} values - Raw scores, with one column per metric.
 * @param {Array<{ rankDirection: "asc" | "desc" | null }>} metricRecords - Ordered
 *   columns; null leaves a column unranked.
 * @returns {import("numpy-ts").NDArray} Matrix of 1-based ranks aligned with `values`.
 */
export const rankColumns = (values, metricRecords) => {
  // If the input is empty, return an empty array with the same shape.
  if (values.size === 0) return computeRankedScores(values);

  // Stack every metric as a column, keeping the numpy array until export.
  return np.column_stack(
    metricRecords.map(({ rankDirection }, index) =>
      rankDirection === null
        ? np.full([values.shape[0], 1], NaN, "float64")
        : computeRankedScores(
            values.slice(":", String(index) + ":" + (index + 1)),
            rankDirection === "desc",
          ),
    ),
  );
};

/**
 * Compute dense ranks for every column of a matrix.
 *
 * Each column is ranked independently against its sorted unique values: ties
 * share the same rank, and the next distinct value continues at the following
 * rank. When `higherRawScoreIsBetter` is true the largest value gets rank 1
 * (for example `[30, 10, 20, 10]` becomes `[1, 3, 2, 3]`); otherwise the
 * smallest value gets rank 1 (the same input becomes `[3, 1, 2, 1]`).
 *
 * A 1-D array is treated as a single column and returned as a 1-D array.
 *
 * @param {import("numpy-ts").NDArray} scores - A 1-D or 2-D array whose columns are ranked.
 * @param {boolean} [higherRawScoreIsBetter=true] - When true, higher raw scores
 *   receive better (lower-numbered) ranks; when false, lower raw scores do.
 * @returns {import("numpy-ts").NDArray} Same shape as `scores`, with each column
 *   replaced by its 1-based dense ranks.
 * @throws {Error} When `scores` has more than 2 dimensions.
 */
export const computeRankedScores = (scores, higherRawScoreIsBetter = true) => {
  // Throw if array with more than 2 dimensions.
  if (scores.ndim > 2) {
    throw new Error(
      `computeRankedScores expects a 1-D or 2-D array, received a ${scores.ndim}-D array.`,
    );
  }

  // Nothing to rank: preserve the input's shape and return an empty array.
  if (scores.size === 0) {
    return np.empty(scores.shape, "float64");
  }

  // `apply_along_axis` ranks each column along axis 0. For a 1-D array that
  // means the whole array is ranked as a single column, which is exactly what
  // we want, so no reshape is required.
  return np.apply_along_axis(rankColumn, 0, scores, higherRawScoreIsBetter);
};
