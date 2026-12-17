// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { MEMBERS_INDICES } from "@/utils/group/validationHelpers";

/**
 * @fileoverview Pure helpers for group members, shared by the load-members
 * step, the preferences step, and the report's member pages.
 *
 * Kept free of component and store dependencies so the file reader, the views,
 * and the report can normalise names, build members, and derive preference
 * checks without duplicating logic.
 */

/**
 * Convert raw text rows into a clean list of member names.
 *
 * Each row is trimmed and empty rows are dropped. Duplicates are preserved on
 * purpose: a group may legitimately contain two members with the same name.
 *
 * @param {Iterable<string>} rows
 * @returns {string[]}
 */
export function normalizeNames(rows) {
  const names = [];

  for (const row of rows) {
    const name = String(row ?? "").trim();
    if (name) names.push(name);
  }

  return names;
}

/**
 * Order a list of names according to the requested mode.
 *
 * `"as-is"` returns the names in their current order, `"alphabetical"` sorts
 * them lexicographically, and `"shuffle"` randomizes them with a Fisher–Yates
 * shuffle. Any other `mode`, including `"as-is"`, returns the input array
 * itself. `"alphabetical"` uses `Array.prototype.sort`, so names that compare
 * equal keep the order the engine gives them rather than a guaranteed one.
 * Only `"alphabetical"` and `"shuffle"` copy the array; the input is never
 * mutated.
 *
 * @param {string[]} names
 * @param {"as-is" | "alphabetical" | "shuffle"} mode
 * @returns {string[]}
 */
export function orderNames(names, mode) {
  if (mode === "alphabetical") return [...names].sort();
  if (mode === "shuffle") return shuffleNames(names);
  return names;
}

/**
 * Return a new array with the names in random order (Fisher–Yates shuffle).
 *
 * @param {string[]} names
 * @returns {string[]}
 */
export function shuffleNames(names) {
  const result = [...names];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Build parsed group members from a list of names.
 *
 * Ids are position-based for now; preferences are not collected until a later
 * step, so there is nothing to preserve across rebuilds yet.
 *
 * @param {string[]} names
 * @returns {Array<{ id: string, name: string, likes: string[], dislikes: string[], noLikes: boolean, noDislikes: boolean }>}
 */
export function buildMembers(names) {
  return names.map((name, index) => ({
    id: MEMBERS_INDICES[index],
    name,
    likes: [],
    dislikes: [],
    noLikes: false,
    noDislikes: false,
  }));
}

/**
 * Order member ids according to their position in the shared id sequence.
 *
 * The input array is never mutated. Ids that are not part of `MEMBERS_INDICES`
 * sort as if they shared one position past the sequence, so they all land at
 * the end in the comparator's tie order rather than their original relative
 * order.
 *
 * @param {string[]} ids
 * @returns {string[]}
 */
export function orderMemberId(ids) {
  return [...ids].sort((a, b) => {
    const indexA = MEMBERS_INDICES.indexOf(a);
    const indexB = MEMBERS_INDICES.indexOf(b);
    return (
      (indexA === -1 ? MEMBERS_INDICES.length : indexA) -
      (indexB === -1 ? MEMBERS_INDICES.length : indexB)
    );
  });
}

/**
 * Determine whether a member has completed both preference categories.
 *
 * Each category is resolved by selecting at least one member or explicitly
 * declaring that no preference or rejection was expressed.
 *
 * @param {{ likes?: string[], dislikes?: string[], noLikes?: boolean, noDislikes?: boolean } | null} member
 * @returns {boolean} `true` when both preference categories are resolved.
 */
export function isMemberComplete(member) {
  if (!member) return false;

  const hasLikes = (member.likes?.length ?? 0) > 0 || Boolean(member.noLikes);
  const hasDislikes = (member.dislikes?.length ?? 0) > 0 || Boolean(member.noDislikes);

  return hasLikes && hasDislikes;
}

/**
 * Count blank and duplicate names across the loaded members.
 *
 * Names are trimmed before comparison. Duplicate counts represent occurrences
 * beyond the first, while blank names are counted separately.
 *
 * @param {Array<{ name?: string }>} members - Members whose names are inspected.
 * @returns {{ emptyNamesCount: number, duplicateNamesCount: number }} The detected issue counts.
 */
export function getMembersNameIssues(members) {
  const names = members.map((member) => String(member?.name ?? "").trim());
  const nonEmptyNames = names.filter(Boolean);

  return {
    emptyNamesCount: names.filter((name) => name === "").length,
    duplicateNamesCount: nonEmptyNames.length - new Set(nonEmptyNames).size,
  };
}
