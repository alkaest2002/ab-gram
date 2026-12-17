// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * Sentinel an impact strategy returns when it abstains.
 *
 * Inclusive convention used by every `{ low, high }` pair: low impact is
 * `value <= low` and high impact is `value >= high`. An infinite bound never
 * matches, so both bounds infinite means "no split".
 *
 * @type {Readonly<{ low: number, high: number }>}
 */
export const NO_SPLIT = Object.freeze({ low: -Infinity, high: Infinity });

/**
 * Integer codes written into the sociometric-status (`ss`) column.
 *
 * Codes 0-2 are the visibility and low-impact statuses, in the order
 * `assignStatus` tests them. Codes 3-8 are grouped by balance (positive,
 * negative, neutral) with average impact before high impact in each pair;
 * `assignStatus` instead tests the three high-impact statuses first. The
 * numeric order is not a severity scale. `UNCLASSIFIED` is only the
 * `np.select` default: valid inputs always match one of the other nine codes.
 *
 * @type {Readonly<{
 *   UNCLASSIFIED: number,
 *   ISOLATED: number,
 *   IGNORED: number,
 *   MARGINAL: number,
 *   APPRECIATED: number,
 *   POPULAR: number,
 *   DISLIKED: number,
 *   REJECTED: number,
 *   AMBIVALENT: number,
 *   CONTROVERSIAL: number,
 * }>}
 */
export const SOCIOMETRIC_STATUS = Object.freeze({
  UNCLASSIFIED: NaN, // no rule matched (unreachable for valid input)
  ISOLATED: 0, // no opinions received, none given
  IGNORED: 1, // no opinions received, but gave opinions
  MARGINAL: 2, // low impact (balance is ignored)
  APPRECIATED: 3, // average impact, positive balance
  POPULAR: 4, // high impact, positive balance
  DISLIKED: 5, // average impact, negative balance
  REJECTED: 6, // high impact, negative balance
  AMBIVALENT: 7, // average impact, neutral balance
  CONTROVERSIAL: 8, // high impact, neutral balance
});
