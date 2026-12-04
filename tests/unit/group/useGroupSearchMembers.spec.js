// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { ref } from "vue";
import { describe, it, expect } from "vite-plus/test";

import { useGroupSearchMembers } from "@/composables/groups/useGroupSearchMembers.js";

const DEFAULT_MEMBERS = [
  { id: "pierpaolo", name: "Pierpaolo Calanna" },
  { id: "alice", name: "Alice" },
  { id: "bob", name: "Bob" },
  { id: "carol", name: "Carol" },
];

/**
 * Instantiate the composable over a fresh, isolated copy of `members`.
 * Each call gets its own `ref`, so tests cannot leak mutations into one another.
 */
function setup(members = DEFAULT_MEMBERS) {
  const membersRef = ref([...members]);
  const { query, filteredMembers } = useGroupSearchMembers(membersRef);
  return { membersRef, query, filteredMembers };
}

/** Map a computed member list to its ids for compact assertions. */
function ids(computedMembers) {
  return computedMembers.value.map((member) => member.id);
}

describe("useGroupSearchMembers", () => {
  it("exposes query and filteredMembers refs with sensible defaults", () => {
    const { query, filteredMembers } = setup([]);

    expect(query.value).toBe("");
    expect(filteredMembers.value).toEqual([]);
  });

  it("returns every member, in original order, for an empty query", () => {
    const { membersRef, filteredMembers } = setup();

    expect(filteredMembers.value).toBe(membersRef.value);
    expect(ids(filteredMembers)).toEqual(["pierpaolo", "alice", "bob", "carol"]);
  });

  it("treats a whitespace-only query as empty", () => {
    const { membersRef, query, filteredMembers } = setup();

    query.value = "   ";

    expect(filteredMembers.value).toBe(membersRef.value);
  });

  it("returns an empty list when no member matches the query", () => {
    const { query, filteredMembers } = setup();

    query.value = "zzz";

    expect(filteredMembers.value).toEqual([]);
  });

  it("returns an empty list for an empty roster, even with a query", () => {
    const { query, filteredMembers } = setup([]);

    query.value = "alice";

    expect(filteredMembers.value).toEqual([]);
  });

  it.each([
    ["E\u0301lodie", "ÉLODIE"],
    ["Élodie", "e\u0301lodie"],
    ["E\u1ab0lodie", "e\u1ab0lodie"],
    ["Νίκος", "νίκος"],
    ["Νίκος", "ΝΊΚΟΣ"],
  ])("matches member %s with query %s", (name, term) => {
    const { query, filteredMembers } = setup([{ id: "match", name }, ...DEFAULT_MEMBERS]);
    query.value = term;
    expect(ids(filteredMembers)).toEqual(["match"]);
  });

  it("does not penalize an accented letter when ranking matches that share it", () => {
    const { query, filteredMembers } = setup([
      { id: "long", name: "Eliana" },
      { id: "short", name: "Élia" },
    ]);
    // "lia" sits in both names. The accent on Élia must not lengthen it, or
    // the shorter name would lose the tie.
    query.value = "lia";
    expect(ids(filteredMembers)).toEqual(["short", "long"]);
  });

  it("treats a and à as different letters", () => {
    const { query, filteredMembers } = setup([
      { id: "plain", name: "A" },
      { id: "grave", name: "À" },
      { id: "acute", name: "Á" },
    ]);

    query.value = "a";
    expect(ids(filteredMembers)).toEqual(["plain"]);

    query.value = "à";
    expect(ids(filteredMembers)).toEqual(["grave"]);

    query.value = "á";
    expect(ids(filteredMembers)).toEqual(["acute"]);
  });

  it("returns no results for à until a name contains that specific accent", () => {
    const { membersRef, query, filteredMembers } = setup([{ id: "other", name: "Ágata" }]);
    query.value = "à";
    expect(ids(filteredMembers)).toEqual([]);

    membersRef.value.push({ id: "match", name: "A\u0300gata" });
    expect(ids(filteredMembers)).toEqual(["match"]);
  });

  it("matches case-insensitively", () => {
    const { query, filteredMembers } = setup();

    query.value = "ALICE";

    expect(ids(filteredMembers)).toEqual(["alice", "pierpaolo"]);
  });

  it("does not accept a plain spelling for an accented member name", () => {
    const { query, filteredMembers } = setup([
      { id: "andre", name: "André" },
      { id: "jose", name: "José" },
    ]);

    query.value = "andre";

    expect(ids(filteredMembers)).toEqual([]);
  });

  it("does not match an accented member name against an unaccented query", () => {
    const { query, filteredMembers } = setup([
      { id: "jose", name: "José" },
      { id: "andre", name: "André" },
    ]);

    query.value = "jose";

    expect(ids(filteredMembers)).toEqual([]);
  });

  it("matches an accented member name when the query uses the same accent", () => {
    const { query, filteredMembers } = setup([
      { id: "jose", name: "José" },
      { id: "andre", name: "André" },
    ]);

    query.value = "josé";

    expect(ids(filteredMembers)).toEqual(["jose"]);
  });

  it("requires the accent when the query explicitly includes it", () => {
    const { query, filteredMembers } = setup([{ id: "jose", name: "Jose" }]);

    query.value = "José";

    expect(ids(filteredMembers)).toEqual([]);
  });

  it("finds members by an ordered subsequence of their name", () => {
    const { query, filteredMembers } = setup();

    // "cln" is not a substring of "Pierpaolo Calanna", but its letters
    // appear in order (c…l…n).
    query.value = "cln";

    expect(ids(filteredMembers)).toEqual(["pierpaolo"]);
  });

  it("matches when all query characters are present but out of order", () => {
    const { query, filteredMembers } = setup([{ id: "bob", name: "Bob" }]);

    // "obb" is not a substring nor a subsequence of "bob", but every
    // character (including the repeated "b") is present.
    query.value = "obb";

    expect(ids(filteredMembers)).toEqual(["bob"]);
  });

  it("matches a substring that starts mid-word", () => {
    const { query, filteredMembers } = setup([{ id: "carol", name: "Carol" }]);

    // "arol" appears inside "Carol" but not at a word boundary.
    query.value = "arol";

    expect(ids(filteredMembers)).toEqual(["carol"]);
  });

  it("ranks exact matches ahead of looser matches", () => {
    const { query, filteredMembers } = setup();

    // "al" is a boundary substring of "Alice", a mid-word substring of
    // "Pierpaolo Calanna", and only a subsequence of "Carol".
    query.value = "al";

    expect(ids(filteredMembers)).toEqual(["alice", "pierpaolo", "carol"]);
  });

  it("rejects a missing letter and still accepts an unordered spread of the same letters", () => {
    const { query, filteredMembers } = setup([
      { id: "anna", name: "Anna" },
      { id: "anxa", name: "Anxa Brian" },
    ]);

    // "annx" is neither a substring nor a subsequence of "Anxa Brian", but
    // every letter is present (the second "n" comes from "Brian"). "Anna"
    // has no "x", so it is excluded. A closer typo is not ranked in.
    query.value = "annx";

    expect(ids(filteredMembers)).toEqual(["anxa"]);
  });

  it("requires a repeated query letter as many times as it was typed", () => {
    const { query, filteredMembers } = setup([
      { id: "bob", name: "Bob" },
      { id: "bobby", name: "Bobby" },
    ]);

    query.value = "bbb";

    expect(ids(filteredMembers)).toEqual(["bobby"]);
  });

  it("requires every word's letters, not a match against one word", () => {
    const { query, filteredMembers } = setup([
      { id: "alice", name: "Alice" },
      { id: "both", name: "Alice Bob" },
    ]);

    query.value = "alice bob";

    expect(ids(filteredMembers)).toEqual(["both"]);
  });

  it("ignores punctuation and repeated spaces in both the query and the name", () => {
    const { query, filteredMembers } = setup([{ id: "pierpaolo", name: "Pierpaolo  Calanna" }]);

    query.value = "pierpaolo, calanna";

    expect(ids(filteredMembers)).toEqual(["pierpaolo"]);
  });

  it("ranks a boundary substring ahead of a mid-word one, then a subsequence, then an unordered match", () => {
    const { query, filteredMembers } = setup([
      { id: "unordered", name: "La" },
      { id: "subsequence", name: "Carla" },
      { id: "midword", name: "Palace" },
      { id: "boundary", name: "Alan" },
    ]);

    query.value = "al";

    expect(ids(filteredMembers)).toEqual(["boundary", "midword", "subsequence", "unordered"]);
  });

  it("ranks the shorter name first when two matches score the same", () => {
    const { query, filteredMembers } = setup([
      { id: "long", name: "Alanzo" },
      { id: "short", name: "Alan" },
    ]);

    query.value = "al";

    expect(ids(filteredMembers)).toEqual(["short", "long"]);
  });

  it("requires an explicit accent as many times as it was typed", () => {
    const { query, filteredMembers } = setup([
      { id: "one", name: "Àgata" },
      { id: "two", name: "Àgàta" },
    ]);

    query.value = "àà";

    expect(ids(filteredMembers)).toEqual(["two"]);
  });

  it("reacts to query changes", () => {
    const { query, filteredMembers } = setup();

    expect(ids(filteredMembers)).toEqual(["pierpaolo", "alice", "bob", "carol"]);

    query.value = "bob";
    expect(ids(filteredMembers)).toEqual(["bob"]);

    query.value = "";
    expect(ids(filteredMembers)).toEqual(["pierpaolo", "alice", "bob", "carol"]);
  });

  it("reacts to changes in the members list", () => {
    const { membersRef, query, filteredMembers } = setup();

    query.value = "dave";
    expect(filteredMembers.value).toEqual([]);

    membersRef.value = [{ id: "dave", name: "Dave" }];
    expect(ids(filteredMembers)).toEqual(["dave"]);
  });
});
