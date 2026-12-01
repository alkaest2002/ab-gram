// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { NO_SPLIT } from "@/analysis/moreno/metrics/sociometricStatus/constants.js";
import { finalizeSplit } from "@/analysis/moreno/metrics/sociometricStatus/impact/helpers.js";

// Strategy parameters.
const MIN_MEMBERS = 7;
const MAX_MEMBERS = 35;
const MAX_HEAD_SHARE = 0.4; // Jiang's head/tail stop: a head this large is no longer a tail

/**
 * Head/tail breaks: recursively split the heavy-tailed "head" (values above
 * the mean) until the classical stop condition.
 *
 * @param {import("numpy-ts").NDArray} sorted - Sorted (ascending) values.
 * @returns {number[]} Break means, in increasing order.
 */
const headTailBreaks = (sorted) => {
  /** @type {number[]} */
  const breaks = [];
  let current = sorted;
  while (current.size > 0) {
    const n = current.size;
    const mean = current.mean();
    const head = current.compress(current.greater(mean));
    if (head.size === 0) break; // no split possible (all values equal)
    breaks.push(mean);
    if (head.size / n >= MAX_HEAD_SHARE) break; // classical stop
    current = head;
  }
  return breaks;
};

/**
 * Head/tail breaks strategy for 7–35 visible members: head/tail breaks only
 * carves the heavy-tailed high end, so this votes on the high cutoff and
 * abstains on the low side (low = -Infinity).
 *
 * @param {{ impactVisibleSorted: import("numpy-ts").NDArray }} context - Sorted visible impacts.
 * @returns {{ low: number, high: number }} Proposed cutoffs, or NO_SPLIT.
 */
export const headTailStrategy = ({ impactVisibleSorted }) => {
  // ========================================================================
  // VOTE ELIGIBILITY — abstain when the strategy requirements are not met.
  // ========================================================================
  if (impactVisibleSorted.size < MIN_MEMBERS || impactVisibleSorted.size > MAX_MEMBERS) {
    return NO_SPLIT;
  }

  // ========================================================================
  // FIND CLASSIFICATION BOUNDARIES — use the final head as the high tail.
  // ========================================================================
  const breaks = headTailBreaks(impactVisibleSorted);
  if (breaks.length === 0) return NO_SPLIT;

  const lastBreak = breaks[breaks.length - 1];
  const highCount = impactVisibleSorted.compress(impactVisibleSorted.greater(lastBreak)).size;
  const highStart = highCount > 0 ? impactVisibleSorted.size - highCount : Infinity;

  // ========================================================================
  // SEPARATION CHECK — no low tail; switch off high if it is not separated.
  // ========================================================================
  return finalizeSplit(impactVisibleSorted, -Infinity, highStart);
};
