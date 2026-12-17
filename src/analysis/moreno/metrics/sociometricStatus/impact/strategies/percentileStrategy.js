// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { NO_SPLIT } from "@/analysis/moreno/metrics/sociometricStatus/constants.js";
import {
  finalizeSplit,
  rankIndex,
} from "@/analysis/moreno/metrics/sociometricStatus/impact/helpers.js";

// Strategy parameters.
const MIN_MEMBERS = 15;
const MAX_MEMBERS = 35;
const LOW_PERCENTILE = 15; // nearest-rank cut; the high cut is mirrored so both tails match in size
const HIGH_PERCENTILE = 85;

/**
 * Plain-percentile strategy for 15–35 visible members: cuts at the configured
 * low/high nearest-rank percentiles, mirrored so both tails hold the same
 * number of members. The rank boundary is never moved: a tail whose boundary
 * value is tied with its neighbour is switched off (see `finalizeSplit`).
 *
 * @param {{ impactVisibleSorted: import("numpy-ts").NDArray }} context - Sorted visible impacts.
 * @returns {{ low: number, high: number }} Proposed cutoffs, or NO_SPLIT.
 */
export const percentileStrategy = ({ impactVisibleSorted }) => {
  // ========================================================================
  // VOTE ELIGIBILITY — abstain when the strategy requirements are not met.
  // ========================================================================
  if (impactVisibleSorted.size < MIN_MEMBERS || impactVisibleSorted.size > MAX_MEMBERS) {
    return NO_SPLIT;
  }

  // ========================================================================
  // FIND CLASSIFICATION BOUNDARIES — use the configured tail percentiles.
  // ========================================================================
  const n = impactVisibleSorted.size;
  const lowEnd = rankIndex(n, LOW_PERCENTILE);
  const highStart = n - 1 - rankIndex(n, 100 - HIGH_PERCENTILE);

  // ========================================================================
  // SEPARATION CHECK — switch off a tail that is not separated by one vote.
  // ========================================================================
  return finalizeSplit(impactVisibleSorted, lowEnd, highStart);
};
