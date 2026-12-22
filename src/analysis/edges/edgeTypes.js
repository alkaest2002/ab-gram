// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import * as np from "numpy-ts";

/**
 * Types listed once per pair and credited to both members in `memberInEdges`.
 *
 * `typeI` and `typeIV` are unordered and stored in matrix order. `typeV` is
 * stored once, oriented from the member who likes to the member who dislikes.
 * @type {Set<string>}
 */
const SYMMETRIC_TYPES = new Set(["typeI", "typeIV", "typeV"]);

/**
 * Count edges credited to each member by type and compute each type's share.
 *
 * A directed edge is attributed to its choosing member (`A`). A symmetric edge
 * (mutual like, mutual dislike, or an opposed exchange) is attributed to both
 * members. The input lists each of those pairs once.
 *
 * @param {string[]} memberIds
 * @param {Record<string, string[][]>} edgeTypes - Edge lists keyed by type name.
 * @returns {Record<string, Record<string, {count: number, share: number}>>}
 *   `result[memberId][edgeType].count` is the count credited to the member in that type.
 *   `share` is `count` divided by the sum of the member's counts across all types,
 *   or 0 if that sum is 0. An edge credited in two types contributes to both counts.
 */
const computeMemberInEdges = (memberIds, edgeTypes) => {
  // i.e. ["typeI", "typeII", "typeIII", "typeIV", "typeV", "typeVI"]
  const typeNames = Object.keys(edgeTypes);

  // Initialize result with zero counts for each member and edge type
  const result = Object.fromEntries(
    memberIds.map((memberId) => [memberId, Object.fromEntries(typeNames.map((type) => [type, 0]))]),
  );

  // Count edges for each type, updating the result object
  for (const [edgeType, edges] of Object.entries(edgeTypes)) {
    const isSymmetric = SYMMETRIC_TYPES.has(edgeType);
    for (const [fromId, toId] of edges) {
      if (Object.hasOwn(result, fromId)) result[fromId][edgeType] += 1;
      if (isSymmetric && Object.hasOwn(result, toId)) result[toId][edgeType] += 1;
    }
  }

  // Normalize by the sum of category counts, not the number of distinct edges.
  for (const counts of Object.values(result)) {
    const total = typeNames.reduce((sum, type) => sum + counts[type], 0);
    for (const type of typeNames) {
      counts[type] = {
        count: counts[type],
        share: total === 0 ? 0 : counts[type] / total,
      };
    }
  }

  return result;
};

/**
 * Classify each non-self directed preference edge into one or two of six types.
 *
 * An edge runs from the choosing member `A` (row `i`) to the chosen member `B`
 * (column `j`). Each edge is returned as a `[aId, bId]` pair of member ids,
 * where `aId` is the id of the choosing member and `bId` the id of the chosen
 * one. Types I, IV, and V list the pair once: I and IV in matrix order, V
 * oriented from the member who likes to the member who dislikes. Self-edges
 * (`i === j`) are ignored.
 *
 * Let `a_ij = 1` when member `i` likes member `j`, and `d_ij = 1` when member
 * `i` dislikes member `j`. Each directed edge `i -> j` combines the forward
 * feelings of `i` with the reverse feelings of `j`:
 *
 *   $$ \text{forward } (i \to j) = (a_{ij},\, d_{ij}) \qquad \text{reverse } (j \to i) = (a_{ji},\, d_{ji}) $$
 *
 * @param {import("numpy-ts").NDArray} adjLikes - Likes adjacency matrix
 *   (`adjLikes[i][j] === 1` means member `i` likes member `j`).
 * @param {import("numpy-ts").NDArray} adjDislikes - Dislikes adjacency matrix
 *   (`adjDislikes[i][j] === 1` means member `i` dislikes member `j`).
 * @param {string[]} memberIds - Member ids aligned with the matrix row/column
 *   order (see `getMemberIndices`).
 * @returns {{
 *   typeI: string[][], typeII: string[][], typeIII: string[][],
 *   typeIV: string[][], typeV: string[][], typeVI: string[][],
 *   memberInEdges: Record<string, Record<string, {count: number, share: number}>>
 * }}
 *   Six edge lists, each holding `[aId, bId]` member-id pairs, plus
 *   `memberInEdges[memberId][type]`: the count credited in that type (`count`) and
 *   its share of the member's counts across all types (`share`, or 0 if none).
 *   `typeI`, `typeIV`, and `typeV` credit both members once per pair within the
 *   type; all other types credit only the choosing member (`A`).
 *
 *   The six types are:
 *   - `typeI`   mutual like (T1, scelte reciproche)
 *   - `typeII`  one-sided like (T2, scelte non reciproche)
 *   - `typeIII` one-sided dislike (T3, rifiuti non reciproci)
 *   - `typeIV`  mutual dislike (T4, rifiuti reciproci)
 *   - `typeV`   a like returned by a dislike, stored `[liker, disliker]`
 *     (T5, scelte ricambiate da rifiuti)
 *   - `typeVI`  `A` both likes and dislikes `B` (T6, preferenze intrapsichiche
 *     ambivalenti)
 *
 *   Overlaps occur around mixed feelings. When `B` both likes and dislikes
 *   `A`, a like-only `A -> B` matches `typeI` and `typeV` (listed `A -> B`),
 *   and a dislike-only `A -> B` matches `typeIV`; the opposed pair is then
 *   listed `B -> A`. When `A` both likes and dislikes `B`, the `A -> B` edge
 *   itself matches only `typeVI`, but the reverse edge still classifies the
 *   pair. When `B` only likes `A`, the pair also appears in `typeI` and in
 *   `typeV` (listed `B -> A`); when `B` only dislikes `A`, it also appears in
 *   `typeIV` and in `typeV` (listed `A -> B`).
 */
export const getEdgeTypes = (adjLikes, adjDislikes, memberIds) => {
  // Boolean helpers. Each takes 0 as false and any other number as true, and
  // returns a new boolean matrix; the input matrices are not mutated.
  const and = np.logical_and; // true where both arguments are true
  const or = np.logical_or; // true where either argument is true
  const not = np.logical_not; // flips every cell

  // Forward (A -> B) preference as three mutually exclusive states. `likesOnly`
  // fails wherever the same cell is also a dislike, including an ambivalent one.
  const likesOnly = and(adjLikes, not(adjDislikes)); // A likes B, does not dislike B
  const dislikesOnly = and(adjDislikes, not(adjLikes)); // A dislikes B, does not like B
  const both = and(adjLikes, adjDislikes); // A likes and dislikes B

  // `.T` is the transpose: cell (i, j) becomes what member j expressed toward
  // member i. Unlike the forward masks, both reverse cells can be true at once,
  // because an ambivalent reply is still a like and still a dislike.
  const likesBack = adjLikes.T; // B likes A
  const dislikesBack = adjDislikes.T; // B dislikes A
  const noneBack = and(not(likesBack), not(dislikesBack)); // B neither likes nor dislikes A

  // One unordered pair. `or(mask, mask.T)` copies a hit into both directions,
  // so a pair found either way is present on both sides. `triu(x, 1)` then
  // zeroes the diagonal and the lower triangle, leaving each pair once, in
  // matrix order (the smaller index first). Needed because an ambivalent edge
  // fails `likesOnly` / `dislikesOnly`, so only the other direction may match.
  // This also covers cases such as: A likes B, and B both likes and dislikes A.
  const mutualPairs = (mask) => np.triu(or(mask, mask.T), 1);

  // HEALTHY. A reciprocated like, or a like the other member did not answer.
  const typeI = mutualPairs(and(likesOnly, likesBack)); // mutual like
  const typeII = and(likesOnly, noneBack); // one-sided like

  // POTENTIALLY PROBLEMATIC. An unanswered dislike, with no like the other way.
  const typeIII = and(dislikesOnly, noneBack); // one-sided dislike

  // PROBLEMATIC. Mutual rejection, or a like returned by a dislike.
  const typeIV = mutualPairs(and(dislikesOnly, dislikesBack)); // mutual dislike

  // Opposed exchange, stored once as liker -> disliker. The two cells of a pair
  // cannot both match: the liker's edge fails `likesOnly` when they also dislike.
  const likeMetByDislike = and(likesOnly, dislikesBack); // A likes B, B dislikes A
  const dislikeMetByLike = and(dislikesOnly, likesBack); // the same exchange, read from B
  // `dislikeMetByLike.T` flips that reverse edge. `not(likeMetByDislike)` keeps
  // the flipped cell only where the forward direction did not already match.
  const typeV = or(likeMetByDislike, and(dislikeMetByLike.T, not(likeMetByDislike)));

  const typeVI = both; // A likes and dislikes B

  /**
   * Translate matrix coordinates `[i, j]` into the matching member-id pair.
   *
   * Self-loops (`i === j`) are dropped here. This is equivalent to zeroing the
   * diagonal first, because entry (i, j) of every mask depends only on
   * (i, j) and (j, i), so off-diagonal entries are unaffected.
   *
   * @param {import("numpy-ts").NDArray} mask - Boolean matrix marking the edges to translate.
   * @returns {string[][]} Array of `[fromId, toId]` member-id pairs.
   */
  const toEdges = (mask) =>
    np
      // Coordinates of every truthy cell, as an (n, 2) array of [row, column].
      .argwhere(mask)
      // Plain JavaScript pairs; nothing after this call is numpy-ts.
      .tolist()
      .filter(([i, j]) => i !== j)
      .map(([i, j]) => [memberIds[i], memberIds[j]]);

  /**
   * Sort edges by choosing-member id for consistent ordering across types.
   *
   * @param {string[][]} edges - Array of `[fromId, toId]` member-id pairs.
   * @returns {string[][]} The edges sorted by the choosing member's id.
   */
  const sortEdges = (edges) => edges.sort((e1, e2) => e1[0].localeCompare(e2[0]));

  const edgeTypes = {
    typeI: sortEdges(toEdges(typeI)),
    typeII: sortEdges(toEdges(typeII)),
    typeIII: sortEdges(toEdges(typeIII)),
    typeIV: sortEdges(toEdges(typeIV)),
    typeV: sortEdges(toEdges(typeV)),
    typeVI: sortEdges(toEdges(typeVI)),
  };

  return {
    ...edgeTypes,
    memberInEdges: computeMemberInEdges(memberIds, edgeTypes),
  };
};
