// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { computed, ref } from "vue";

/**
 * Lower-case a value, strip diacritics, and collapse runs of non-alphanumeric
 * characters to single spaces, so "Pierpaolo Calanna" and "pierpaolo  calanna"
 * compare equally.
 * @param {string} value
 * @returns {string}
 */
function normalizeForSearch(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/**
 * Accented letters in a string, each as its NFD base-plus-mark sequence.
 *
 * `à` must not satisfy a query for `á`, or for an unaccented `a`. Callers count
 * these sequences and require the name to contain each one at least as often
 * as the query does. Unaccented query letters are not listed here, so they
 * still match accented names through the stripped form from `normalizeForSearch`.
 *
 * @param {string} value
 * @returns {string[]}
 */
function accentedLetters(value) {
  return (
    value
      .toLowerCase()
      .normalize("NFD")
      .match(/\p{L}\p{M}+/gu) ?? []
  );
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
 * Compute Levenshtein distance (edit distance) between two strings.
 * Lower is better; 0 = exact match.
 * One row of the distance matrix is kept, so the extra space is O(min(a, b)).
 * If the minimum of a row already exceeds `threshold`, the function returns
 * `threshold + 1` instead of the true distance: the caller only tests
 * `distance <= threshold`.
 *
 * @param {string} a
 * @param {string} b
 * @param {number} [threshold=Infinity] - Stop once the distance is known to exceed this.
 * @returns {number}
 */
function editDistance(a, b, threshold = Infinity) {
  // Swap so we iterate over the shorter string
  let short = a;
  let long = b;
  if (short.length > long.length) {
    [short, long] = [long, short];
  }

  let prev = Array(short.length + 1)
    .fill(0)
    .map((_, i) => i);
  let curr = Array(short.length + 1).fill(0);

  for (let j = 1; j <= long.length; j++) {
    curr[0] = j;
    let rowMin = j; // Track minimum in current row for early termination

    for (let i = 1; i <= short.length; i++) {
      const cost = short[i - 1] === long[j - 1] ? 0 : 1;
      curr[i] = Math.min(
        curr[i - 1] + 1, // insertion
        prev[i] + 1, // deletion
        prev[i - 1] + cost, // substitution
      );
      rowMin = Math.min(rowMin, curr[i]);
    }

    // Early termination: if minimum in row exceeds threshold, no way to recover
    if (rowMin > threshold) return threshold + 1;

    [prev, curr] = [curr, prev];
  }

  return prev[short.length];
}

/**
 * Rank a single name against the query. Lower is better; `null` means no match.
 * Scoring hierarchy (lower is better):
 *
 * - 0 / 0.5: the query is a substring, at a word boundary or mid-word.
 * - 2–3.8: ordered subsequence. A mid-word start adds 0.3; gaps add 0.05 each,
 *   capped at 1.5.
 * - 4: every query character is present, ignoring order.
 * - 5+: smallest per-word edit distance that stays within 40% of the longer word.
 *
 * `useGroupSearchMembers` only calls this after the name has already passed the
 * character-count filter, so the edit-distance branch never admits a substitution
 * or a missing character into the public results. The counts argument is computed
 * once per name by that caller.
 * @param {string} normalizedName
 * @param {string} normalizedTerm
 * @param {Map<string, number>} nameCharCounts - Pre-computed character counts from normalizedName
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
    return 2 + boundaryBonus + gapPenalty;
  }

  // Every character present, order ignored. Counts were computed with the name.
  if (hasAllCharacters(normalizedTerm, nameCharCounts)) {
    return 4;
  }

  // Typo tolerance: edit distance between query words and name words.
  // `editDistance` stops once a pair is known to miss its own threshold.
  const termWords = normalizedTerm.split(" ").filter(Boolean);
  const nameWords = normalizedName.split(" ");

  let bestDistance = Infinity;

  for (const termWord of termWords) {
    for (const nameWord of nameWords) {
      // Calculate threshold: 40% of the longer word's length
      const threshold = Math.max(termWord.length, nameWord.length) * 0.4;

      // A distance already within this pair's allowance cannot be beaten by it,
      // so the pair is skipped. A stricter pair (smaller threshold) is still tried.
      if (bestDistance <= threshold) continue;

      const distance = editDistance(termWord, nameWord, threshold);
      if (distance <= threshold) {
        bestDistance = Math.min(bestDistance, distance);
      }
    }
  }

  if (bestDistance < Infinity) {
    return 5 + bestDistance * 0.1;
  }

  return null;
}

/**
 * Search group members by normalized substring, ordered subsequence, or
 * unordered character match. Candidates must contain every query character;
 * the scoring helper's edit-distance fallback therefore does not broaden the
 * public result set to substitutions or missing characters.
 *
 * Unaccented query letters match accented names, but explicitly accented
 * letters must occur with the same accent and multiplicity in the name.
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
        accents: charCounts(accentedLetters(member.name)),
        charCounts: charCounts(normalized),
      };
    });
  });

  const filteredMembers = computed(() => {
    const term = query.value.trim();
    if (!term) return members.value;

    const normalizedTerm = normalizeForSearch(term);
    const requiredAccents = charCounts(accentedLetters(term));

    // Single-pass scoring, filtering, and sorting
    const scored = normalizedCache.value
      .reduce(
        /**
         * @param {Array<{ member: { id: string, name: string }, compositeScore: number }>} results
         */
        (results, entry) => {
          // Initial check: exclude names that do not contain every query
          // character before running the scoring mechanism.
          for (const [letter, count] of requiredAccents) {
            if ((entry.accents.get(letter) ?? 0) < count) return results;
          }
          if (!hasAllCharacters(normalizedTerm, entry.charCounts)) {
            return results;
          }

          // Score the name against the normalized term
          const primaryScore = scoreNormalizedName(
            entry.normalized,
            normalizedTerm,
            entry.charCounts,
          );

          // Early termination: skip entries that don't match at all
          if (primaryScore === null) return results;

          // Substring hits (score ≤ 1) outrank every weaker match. Shorter names
          // rank slightly ahead of an equal score; the first character only breaks
          // remaining ties, in code-unit order, not as a locale sort.
          const isExactMatch = primaryScore <= 1;
          const nameLengthPenalty = entry.normalized.length * 0.001;

          const compositeScore =
            primaryScore +
            (isExactMatch ? -1000 : 0) +
            nameLengthPenalty +
            entry.normalized.charCodeAt(0) / 10000;

          results.push({
            member: entry.member,
            compositeScore,
          });

          return results;
        },
        /** @type {Array<{ member: { id: string, name: string }, compositeScore: number }>} */ ([]),
      )
      .sort((a, b) => a.compositeScore - b.compositeScore);

    return scored.map((entry) => entry.member);
  });

  return { query, filteredMembers };
}
