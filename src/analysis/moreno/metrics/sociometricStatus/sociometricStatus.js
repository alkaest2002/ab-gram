// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import * as np from "numpy-ts";
import { SOCIOMETRIC_STATUS } from "@/analysis/moreno/metrics/sociometricStatus/constants.js";
import { classifyImpactByVote } from "@/analysis/moreno/metrics/sociometricStatus/impact/classify.js";
import { classifyBalance } from "@/analysis/moreno/metrics/sociometricStatus/balance/classify.js";
import { classifyVisibility } from "@/analysis/moreno/metrics/sociometricStatus/visibility/classify.js";

export { SOCIOMETRIC_STATUS } from "@/analysis/moreno/metrics/sociometricStatus/constants.js";

// ============================================================================
// STATUS ASSIGNMENT (decision tree, first match wins)
// ============================================================================
/**
 * Map visibility, impact class and balance to the final sociometric status
 * codes using the first-match-wins decision tree.
 *
 * @param {{ isolated: import("numpy-ts").NDArray, ignored: import("numpy-ts").NDArray }} visibilityClassification - Visibility classification.
 * @param {{ isLowImpact: import("numpy-ts").NDArray, isHighImpact: import("numpy-ts").NDArray, isAverageImpact: import("numpy-ts").NDArray }} impactClassification - Impact classification.
 * @param {{ isPositiveBalance: import("numpy-ts").NDArray, isNegativeBalance: import("numpy-ts").NDArray, isNeutralBalance: import("numpy-ts").NDArray }} balanceClassification - Balance classification.
 * @returns {import("numpy-ts").NDArray} Status codes (0-8, or NaN as safety default).
 */
const assignStatus = (visibilityClassification, impactClassification, balanceClassification) => {
  const S = SOCIOMETRIC_STATUS;
  const { isolated, ignored } = visibilityClassification;
  const { isLowImpact, isHighImpact, isAverageImpact } = impactClassification;
  const { isPositiveBalance, isNegativeBalance, isNeutralBalance } = balanceClassification;

  // `select` has no dtype argument; NaN in the default already forces a float
  // result, and the cast makes that float64 explicit.
  return np
    .select(
      [
        isolated,
        ignored,
        isLowImpact,
        isHighImpact.logical_and(isPositiveBalance),
        isHighImpact.logical_and(isNegativeBalance),
        isHighImpact.logical_and(isNeutralBalance),
        isAverageImpact.logical_and(isPositiveBalance),
        isAverageImpact.logical_and(isNegativeBalance),
        isAverageImpact.logical_and(isNeutralBalance),
      ],
      [
        S.ISOLATED,
        S.IGNORED,
        S.MARGINAL,
        S.POPULAR,
        S.REJECTED,
        S.CONTROVERSIAL,
        S.APPRECIATED,
        S.DISLIKED,
        S.AMBIVALENT,
      ],
      S.UNCLASSIFIED, // safety default (unreachable for valid inputs)
    )
    .astype("float64");
};

// ============================================================================
// ORCHESTRATOR
// ============================================================================

/**
 * Classify members into sociometric status (codes 0-8; NaN is a safety
 * default that is unreachable for valid input).
 *
 * VISIBILITY (takes precedence over everything else)
 * - Isolated: impact = 0 and expressivity = 0
 * - Ignored:  impact = 0 and expressivity > 0
 *
 * IMPACT CLASSIFICATION (plurality vote of the splitting strategies)
 * Cutoffs are fitted only on members who received at least one opinion
 * (impact > 0), so isolated and ignored members do not pull the thresholds
 * down. Below four visible members there is no vote: everyone who is not
 * isolated or ignored is average, though each strategy's proposal is still
 * recorded. A proposal with both bounds infinite (`NO_SPLIT`) abstains.
 * One-sided strategies vote only for the tail they flag; two-sided strategies
 * also vote "average" for the middle band. Every proposal then passes through
 * `finalizeSplit`: a tail whose boundary value is tied with the next value
 * outside the tail is switched off (infinite bound), and a
 * two-tail split whose middle does not outnumber each tail is reduced to the
 * cheaper merge or dropped.
 * Nine strategies each propose `{ low, high }` (see `impact/registry.js`):
 * - Jenks (7..35 visible): five Fisher-Jenks classes, collapsed to low /
 *   middle / high (three classes when only three or four distinct values
 *   exist). Votes only when goodness of variance fit is at least 0.75.
 * - Largest gap (4..6 visible): the two widest adjacent gaps. When the
 *   second and third widest are tied, only the smaller side of a unique
 *   widest gap is flagged.
 * - Head/tail (7..35 visible): recursive heavy-tail split above the mean;
 *   votes only on the high cutoff (`low` is -Infinity).
 * - Inverted head/tail (7..35 visible): the same split below the mean;
 *   votes only on the low cutoff (`high` is Infinity).
 * - Percentile (15..35 visible): nearest-rank 15th and 85th, mirrored so
 *   the two tails hold the same number of members. A tail with a tied
 *   boundary is switched off, not trimmed.
 * - Tukey (15..35 visible): strict fences at Q1 - IQR and Q3 + IQR, tighter
 *   than Tukey's usual inner fences (1.5 IQR). A value on a fence is not an
 *   outlier. Abstains when IQR is zero.
 * - Robust z-score (15..35 visible): values beyond median ± 3.5 * 1.4826 *
 *   MAD, with MAD floored at 0.5.
 * - Small group (4..6 visible): the widest gap, leftmost on a tie, when it
 *   spans at least two opinions and dominates the runner-up or the spread.
 *   The smaller side is the tail. Equal sides leave no average band, so the
 *   proposal abstains.
 * - Majority baseline (4..6 visible): a score shared by a strict majority.
 *   Scores at least two opinions below or above it vote low or high, and
 *   the two sides qualify independently.
 * For every visible size from 4 through 35 at least three strategies are
 * eligible. If none of them proposes a numeric cutoff, everyone is average.
 * Otherwise the class is the plurality of the votes cast: average wins only
 * when it has strictly more votes than both low and high, and low beats high
 * on a tie. A member nobody voted on is average. Comparisons are inclusive
 * (`impact <= low`, `impact >= high`), so members tied with an observed
 * cutoff share its class and a tail can be larger than the nominal percentile.
 *
 * BALANCE CLASSIFICATION (dynamic ratio threshold)
 * - Positive: rp > threshold x rr
 * - Negative: rr > threshold x rp
 * - Neutral:  neither
 * The threshold depends on impact (total opinions received, n):
 * - n <= 3:  2.0 (strict, little evidence)
 * - n >= 15: 1.5 (lenient, more evidence)
 * - linear interpolation in between
 *
 * Note: low impact deliberately overrides balance. A member in the bottom
 * impact tier is "Marginal" even if their few opinions are mostly negative.
 *
 * Formula. With `n_i` the opinions received, the balance threshold is
 *
 *   $$ t(n_i) = 2 - 0.5 \cdot \frac{\max\bigl(0,\ \min(n_i - 3,\ 12)\bigr)}{12} $$
 *
 * so balance is positive when `rp_i > t(n_i) \cdot rr_i`, negative when
 * `rr_i > t(n_i) \cdot rp_i`, and neutral otherwise. The status itself has no
 * closed form: it is the first matching row of the decision tree above.
 *
 * @param {import("numpy-ts").NDArray} rp - Received positive nominations.
 * @param {import("numpy-ts").NDArray} rr - Received negative nominations.
 * @param {import("numpy-ts").NDArray} expressivity - Opinions given (gp + gr).
 * @param {import("numpy-ts").NDArray} impact - Opinions received (rp + rr).
 * @returns {{
 *   status: import("numpy-ts").NDArray,
 *   impactThresholds: Array<{ strategy: string, thresholds: { low: number, high: number } }>,
 * }} Status codes (same shape as the inputs) plus the impact thresholds each
 *   strategy proposed, for research/debugging.
 */
export const computeSociometricStatus = (rp, rr, expressivity, impact) => {
  // --------------------------------------------------------------------------------------
  // Classify visibility
  // --------------------------------------------------------------------------------------
  const visibilityClassification = classifyVisibility(impact, expressivity);

  // --------------------------------------------------------------------------------------
  // Classify impact
  // --------------------------------------------------------------------------------------
  const impactVisibleSorted = impact.compress(impact.greater(0)).sort();
  const impactClassification = classifyImpactByVote(impact, impactVisibleSorted);

  // --------------------------------------------------------------------------------------
  // Classify balance
  // --------------------------------------------------------------------------------------
  const balanceClassification = classifyBalance(rp, rr, impact);

  // --------------------------------------------------------------------------------------
  // Assign status
  // --------------------------------------------------------------------------------------
  const status = assignStatus(
    visibilityClassification,
    impactClassification,
    balanceClassification,
  );

  return { status, impactThresholds: impactClassification.impactThresholds };
};
