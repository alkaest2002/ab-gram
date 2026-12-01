// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import * as np from "numpy-ts";
import { computeRankedScores } from "./rankedScores.js";

/**
 * Decimal places used when rounding fractional SNA scores and when formatting
 * compact report chips. Integers are shown verbatim by `formatValue`.
 */
export const DECIMAL_PLACES = 3;

/**
 * Cell, rank and formatting helpers for the individual metric tables on a
 * member's report page.
 *
 * Moreno and SNA exports share one columnar shape (see
 * `src/analysis/moreno/metrics/morenoMetrics.js` and
 * `src/analysis/sna/metrics/snaMetrics.js`): `ids` lists the row labels,
 * `metrics` the column labels, and `rawValuesById` / `rankedValuesById` /
 * `rankedValuesByMetric` the numeric tables. Kept free of component
 * dependencies so the report sub-components share one implementation.
 */

/**
 * Row index of a member id inside a metric object's `ids` array.
 *
 * @param {{ ids?: (string | number)[] } | null} metric
 * @param {string | number} id - Member id to find.
 * @returns {number} The member's row index, or `-1` when it is absent.
 */
export function readMemberIndex(metric, id) {
  return (metric?.ids ?? []).indexOf(id);
}

/**
 * Column index of a metric key inside a metric object's `metrics` array.
 *
 * @param {{ metrics?: string[] } | null} metric
 * @param {string} id - Metric key to find.
 * @returns {number} The metric's column index, or `-1` when it is absent.
 */
export function readMetricIndex(metric, id) {
  return (metric?.metrics ?? []).indexOf(id);
}

/**
 * Raw value at a member/metric cell, returning NaN when the cell is missing.
 *
 * @param {{ rawValuesById?: number[][] } | null} metrics
 * @param {number} memberIndex
 * @param {number} metricIndex
 * @returns {number}
 */
export function readRawScore(metrics, memberIndex, metricIndex) {
  if (memberIndex < 0 || metricIndex < 0) return NaN;
  return metrics?.rawValuesById?.[memberIndex]?.[metricIndex] ?? NaN;
}

/**
 * Look up a raw score by member and metric ID.
 *
 * @param {{ ids?: (string | number)[], metrics?: string[], rawValuesById?: number[][] } | null} metrics
 * @param {string | number} memberId - Member ID identifying the row.
 * @param {string} metricId - Metric key identifying the column.
 * @returns {number} The raw score, or NaN if either ID or the cell is missing.
 */
export function rawScoreById(metrics, memberId, metricId) {
  return readRawScore(
    metrics,
    readMemberIndex(metrics, memberId),
    readMetricIndex(metrics, metricId),
  );
}

/**
 * Rank value at a member/metric cell, returning NaN when the cell is missing.
 *
 * @param {{ rankedValuesById?: number[][] } | null} metrics
 * @param {number} memberIndex
 * @param {number} metricIndex
 * @returns {number}
 */
export function readRankScore(metrics, memberIndex, metricIndex) {
  if (memberIndex < 0 || metricIndex < 0) return NaN;
  return metrics?.rankedValuesById?.[memberIndex]?.[metricIndex] ?? NaN;
}

/**
 * Highest dense rank for a metric: `rankedValuesByMetric[m]` is the rank column,
 * so its maximum is the denominator of the "rank / max rank" chip suffix. A missing or empty column yields NaN.
 *
 * @param {{ rankedValuesByMetric?: number[][] } | null} metrics
 * @param {number} metricIndex
 * @returns {number}
 */
export function readMaxRankScore(metrics, metricIndex) {
  const column = metrics?.rankedValuesByMetric?.[metricIndex] ?? [];
  const ranks = column.filter(Number.isFinite);
  return ranks.length ? Math.max(...ranks) : NaN;
}

/**
 * Raw values are whole numbers for the Moreno indices and decimals in [0, 1]
 * for the SNA centralities; show integers verbatim and round fractions to the configured precision
 * without a leading zero (e.g. `.25`) so the compact chips stay readable.
 *
 * @param {number} value
 * @returns {string}
 */
export function formatValue(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "—";
  if (Number.isInteger(num)) return String(num);
  return String(
    Math.round(num * Math.pow(10, DECIMAL_PLACES)) / Math.pow(10, DECIMAL_PLACES),
  ).replace(/^(-?)0\./, "$1.");
}

/**
 * The `pct` fields on edges/structures are 0-1 fractions; present them as a
 * whole percentage (a single decimal would be noise on these dense chips).
 *
 * @param {number} value
 * @returns {string}
 */
export function formatShare(value) {
  return `${Math.round(Number(value) * 100)}%`;
}

/**
 * Deterministic PRNG (mulberry32), with the same contract as Math.random.
 *
 * @param {number} seed - The seed.
 * @returns {() => number} A function returning a float in `[0, 1)`.
 */
export function mulberry32(seed) {
  let a = seed >>> 0;

  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Rank each metric independently. Ties share a rank without gaps; NaN stays unranked.
 *
 * @param {import("numpy-ts").NDArray} values - Raw scores, with one column per metric.
 * @param {Array<{ rankDirection: "asc" | "desc" | null }>} metricRecords - Ordered columns; null leaves a column unranked.
 * @returns {import("numpy-ts").NDArray} Matrix of 1-based ranks aligned with `values`.
 */
export const rankMetricColumns = (values, metricRecords) => {
  // If the input is empty, return an empty array with the same shape.
  if (values.size === 0) return computeRankedScores(values);

  // Stack every metric as a column, keeping the numpy array until export.
  return np.column_stack(
    metricRecords.map(({ rankDirection }, index) =>
      rankDirection === null
        ? np.full([values.shape[0], 1], NaN)
        : computeRankedScores(
            values.slice(":", String(index) + ":" + (index + 1)),
            rankDirection === "desc",
          ),
    ),
  );
};
