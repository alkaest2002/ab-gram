// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { MEMBERS_INDICES } from "@/utils/group/validationHelpers";

/**
 * @fileoverview Pure helpers for group members, shared by the load-members
 * step, the manage-members step, the preferences step, and the group store.
 *
 * Kept free of component and store dependencies so those callers can normalize
 * names, build members, and derive preference checks without duplicating logic.
 */

/**
 * Convert raw text rows into a clean list of member names.
 *
 * Each entry is coerced with `String`, trimmed, and dropped when empty.
 * Duplicates are preserved on purpose: a group may legitimately contain two
 * members with the same name.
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
 * `"alphabetical"` copies the array and sorts it by UTF-16 code unit, which is
 * stable, so equal names keep their relative order. `"shuffle"` returns a
 * Fisher–Yates shuffle. `"as-is"` and any other mode return the input array
 * itself. Only the first two modes copy the array; the input is never mutated.
 *
 * @param {string[]} names
 * @param {string} mode - `"as-is"`, `"alphabetical"`, or `"shuffle"`.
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
 * Build group members from a list of names.
 *
 * Each id is the character at the same index in `MEMBERS_INDICES`, and is
 * `undefined` once that sequence is exhausted. Preference lists start empty and
 * both no-preference flags are false; nothing is carried over from a previous
 * member list.
 *
 * @param {string[]} names
 * @returns {Array<{ id: string | undefined, name: string, likes: string[], dislikes: string[], noLikes: boolean, noDislikes: boolean }>}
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
 * Order member ids according to their position in `MEMBERS_INDICES`.
 *
 * The input array is never mutated. Ids missing from the sequence compare as
 * equal, so a stable sort keeps their original relative order at the end.
 * Duplicate known ids keep their relative order for the same reason.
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
 * A category is resolved by a non-empty list or a truthy no-preference flag.
 * The listed ids are not checked. A missing member is not complete.
 *
 * @param {{ likes?: string[], dislikes?: string[], noLikes?: boolean, noDislikes?: boolean } | null | undefined} member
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
 * Names are trimmed before a case-sensitive comparison. Duplicate counts
 * represent occurrences beyond the first, while blank names are counted
 * separately and are not themselves duplicates.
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
