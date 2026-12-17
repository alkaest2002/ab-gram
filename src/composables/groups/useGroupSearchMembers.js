// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useGroupSearchMembers — fuzzy search over the group's member list.
 *
 * Scope: a reactive `query` ref and a `filteredMembers` computed that ranks
 * members against it. Matching runs on normalized text (lower-cased, NFC,
 * punctuation collapsed to spaces; accents are significant, so `a` ≠ `à`) in
 * three tiers, best first: exact substring, ordered subsequence ("sf" finds
 * "Emma Sofia", penalized by gaps and mid-word starts), and order-free
 * character containment with repetition counts. A missing or substituted
 * character is never a match. Ties break by score, then shorter name, then
 * locale order; equal names keep their original order (stable sort).
 * Normalized names and
 * character counts are cached per member and recomputed only when the list
 * changes; an empty query returns the list untouched.
 *
 * Out of scope: selection state (see `useGroupSelectPreferences`), mutating
 * the member list, highlighting matched characters, and rendering results.
 */

import { computed, ref } from "vue";

/**
 * Lower-case a value and collapse runs of non-alphanumeric characters to
 * single spaces, so "Pierpaolo Calanna" and "pierpaolo  calanna" compare
 * equally.
 *
 * Accents stay on the letter. `a` and `à` are different characters, and so are
 * `à` and `á`. NFC runs after lower-casing because case folding can split a
 * letter into a base plus a mark (`A\u0300` becomes `a` + grave); composing
 * again makes that form equal to `à`. Combining marks that do not compose are
 * kept, so they still distinguish the letter they sit on.
 * @param {string} value
 * @returns {string}
 */
function normalizeForSearch(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

/**
 * Whether `needle` occurs as an ordered subsequence of `haystack` — the case
 * where "sf" should find "Emma Sofia" — and, if so, how far apart its
 * letters are.
 * @param {string} needle
 * @param {string} haystack
 * @returns {{ gaps: number, startsAtWordBoundary: boolean } | null}
 */
function subsequenceInfo(needle, haystack) {
  let cursor = -1;
  let firstIndex = -1;
  let gaps = 0;

  for (let i = 0; i < needle.length; i++) {
    const next = haystack.indexOf(needle[i], cursor + 1);
    if (next === -1) return null;
    if (i === 0) firstIndex = next;
    else gaps += next - cursor - 1;
    cursor = next;
  }

  return {
    gaps,
    startsAtWordBoundary: firstIndex === 0 || haystack[firstIndex - 1] === " ",
  };
}

/**
 * Count how many times each character appears in a string.
 * @param {Iterable<string>} value
 * @returns {Map<string, number>}
 */
function charCounts(value) {
  const counts = new Map();
  for (const char of value) {
    counts.set(char, (counts.get(char) ?? 0) + 1);
  }
  return counts;
}

/**
 * Check if every character in needle appears in haystack at least as
 * many times as it appears in needle (repetitions count). Uses a pre-computed
 * character-frequency Map for O(needle.length) lookups.
 * @param {string} needle
 * @param {Map<string, number>} haystackCharCounts - Pre-computed character counts from haystack
 * @returns {boolean}
 */
function hasAllCharacters(needle, haystackCharCounts) {
  const needleCharCounts = charCounts(needle);
  for (const [char, count] of needleCharCounts) {
    if ((haystackCharCounts.get(char) ?? 0) < count) return false;
  }
  return true;
}

/**
 * Rank a single name against the query. Lower is better; `null` means no match.
 *
 * - 0 / 0.5: the query is a substring, at a word boundary or mid-word.
 * - 2–3.8: ordered subsequence. A mid-word start adds 0.3; gaps add 0.05 each,
 *   capped at 1.5.
 * - 4: every query character is present, ignoring order.
 *
 * A missing or substituted character is not a match. A substring or
 * subsequence match already implies every character is present, so the
 * character-count check is only needed for the final, order-free tier.
 * The counts argument is computed once per name by the caller.
 *
 * Scores are rounded to two decimals so that sums such as `2 + 0.3 + gaps * 0.05`
 * compare equal when they should, instead of differing by floating-point noise.
 *
 * @param {string} normalizedName
 * @param {string} normalizedTerm
 * @param {Map<string, number>} nameCharCounts - Character counts of `normalizedName`.
 * @returns {number | null}
 */
function scoreNormalizedName(normalizedName, normalizedTerm, nameCharCounts) {
  if (!normalizedTerm || !normalizedName) return null;

  // Exact substring match (best possible)
  const index = normalizedName.indexOf(normalizedTerm);
  if (index !== -1) {
    const startsAtWordBoundary = index === 0 || normalizedName[index - 1] === " ";
    return startsAtWordBoundary ? 0 : 0.5;
  }

  // Ordered subsequence match (e.g., "cln" → "calanna")
  const info = subsequenceInfo(normalizedTerm, normalizedName);
  if (info) {
    const boundaryBonus = info.startsAtWordBoundary ? 0 : 0.3;
    const gapPenalty = Math.min(info.gaps * 0.05, 1.5);
    return Math.round((2 + boundaryBonus + gapPenalty) * 100) / 100;
  }

  // Every character present, order ignored.
  if (hasAllCharacters(normalizedTerm, nameCharCounts)) {
    return 4;
  }

  return null;
}

/**
 * Search group members by normalized substring, ordered subsequence, or
 * unordered character match. A name that is missing a query character, or that
 * has one too few of a repeated character, is excluded. A substitution is not
 * a match.
 *
 * Accented and unaccented letters are different characters, so `a` does not
 * match `à`, and `à` does not match `á`. A composed letter and the same letter
 * written as a base plus its mark still compare equal.
 *
 * Results are ordered by score, then by normalized name length (shorter
 * first), then by `localeCompare` on the normalized name. Members that still
 * tie keep their original order, because `Array.prototype.sort` is stable.
 *
 * @param {import('vue').Ref<Array<{ id: string, name: string }>>} members
 * @returns {{
 *   query: import('vue').Ref<string>,
 *   filteredMembers: import('vue').ComputedRef<Array<{ id: string, name: string }>>
 * }}
 */
export function useGroupSearchMembers(members) {
  const query = ref("");

  // Pre-compute normalized names and character counts
  const normalizedCache = computed(() => {
    return members.value.map((member) => {
      const normalized = normalizeForSearch(member.name);
      return {
        member,
        normalized,
        charCounts: charCounts(normalized),
      };
    });
  });

  const filteredMembers = computed(() => {
    const term = query.value.trim();
    if (!term) return members.value;

    const normalizedTerm = normalizeForSearch(term);

    // Single-pass scoring and filtering, then a multi-key sort
    const scored = normalizedCache.value
      .reduce(
        /**
         * @param {Array<{ member: { id: string, name: string }, score: number, length: number, normalized: string }>} results
         */
        (results, entry) => {
          const score = scoreNormalizedName(entry.normalized, normalizedTerm, entry.charCounts);

          // No match at all
          if (score === null) return results;

          results.push({
            member: entry.member,
            score,
            length: entry.normalized.length,
            normalized: entry.normalized,
          });

          return results;
        },
        /** @type {Array<{ member: { id: string, name: string }, score: number, length: number, normalized: string }>} */ ([]),
      )
      .sort(
        (a, b) =>
          a.score - b.score || a.length - b.length || a.normalized.localeCompare(b.normalized),
      );

    return scored.map((entry) => entry.member);
  });

  return { query, filteredMembers };
}
