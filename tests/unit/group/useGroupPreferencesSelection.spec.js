// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { ref } from "vue";
import { describe, it, expect } from "vite-plus/test";

import { useGroupSearchMembers } from "@/composables/groups/useGroupSearchMembers.js";
import { useGroupPreferencesSelection } from "@/composables/groups/useGroupSelectPreferences.js";

const DEFAULT_MEMBERS = [
  { id: "alice", name: "Alice" },
  { id: "bob", name: "Bob" },
  { id: "carol", name: "Carol" },
];

/**
 * Instantiate the selection composable over the real search composable, so
 * `filteredMembers` reacts to `query` exactly as it does in the component.
 * `selectedRef` is the v-model source, written directly by the composable.
 */
function setup(members = DEFAULT_MEMBERS, selected = []) {
  const membersRef = ref([...members]);
  const { query, filteredMembers } = useGroupSearchMembers(membersRef);

  const selectedRef = ref([...selected]);

  const { selectedIds, toggle, toggleFiltered } = useGroupPreferencesSelection({
    query,
    filteredMembers,
    modelValue: selectedRef,
  });

  return { membersRef, query, selectedRef, selectedIds, toggle, toggleFiltered };
}

describe("useGroupPreferencesSelection", () => {
  describe("toggle", () => {
    it("replaces the model array without mutating the parent-owned value", () => {
      const { selectedRef, toggle } = setup(DEFAULT_MEMBERS, ["alice"]);
      const original = selectedRef.value;

      toggle({ id: "bob" });

      const withBob = selectedRef.value;
      expect(withBob).not.toBe(original);
      expect(original).toEqual(["alice"]);

      toggle({ id: "alice" });

      expect(selectedRef.value).not.toBe(withBob);
      expect(withBob).toEqual(["alice", "bob"]);
      expect(selectedRef.value).toEqual(["bob"]);
    });
    it("adds a member that is not yet selected", () => {
      const { selectedIds, selectedRef, toggle } = setup(DEFAULT_MEMBERS, []);

      toggle({ id: "bob", name: "Bob" });

      expect(selectedIds.value).toEqual(["bob"]);
      expect(selectedRef.value).toEqual(["bob"]);
    });

    it("removes a member that is already selected", () => {
      const { selectedIds, toggle } = setup(DEFAULT_MEMBERS, ["alice", "bob"]);

      toggle({ id: "alice", name: "Alice" });

      expect(selectedIds.value).toEqual(["bob"]);
    });

    it("toggles a member that is not first in the filtered list", () => {
      const { selectedIds, toggle } = setup(DEFAULT_MEMBERS, []);

      // "Carol" is not the first member in the list; toggling must still work.
      toggle({ id: "carol", name: "Carol" });

      expect(selectedIds.value).toEqual(["carol"]);
    });
  });

  describe("toggleFiltered", () => {
    it("does nothing when the query is empty", () => {
      const { selectedIds, selectedRef, toggleFiltered } = setup(DEFAULT_MEMBERS, ["alice"]);

      toggleFiltered();

      expect(selectedIds.value).toEqual(["alice"]);
      expect(selectedRef.value).toEqual(["alice"]);
    });

    it("treats a whitespace-only query as empty", () => {
      const { query, selectedIds, selectedRef, toggleFiltered } = setup(DEFAULT_MEMBERS, ["alice"]);

      query.value = "   ";
      toggleFiltered();

      expect(selectedIds.value).toEqual(["alice"]);
      expect(selectedRef.value).toEqual(["alice"]);
    });

    it("does nothing when no member matches the query", () => {
      const { query, selectedIds, selectedRef, toggleFiltered } = setup(DEFAULT_MEMBERS, ["alice"]);

      query.value = "zzz";
      toggleFiltered();

      expect(selectedIds.value).toEqual(["alice"]);
      expect(selectedRef.value).toEqual(["alice"]);
    });

    it("toggles only the first member that matches the query", () => {
      const { query, selectedIds, toggleFiltered } = setup(DEFAULT_MEMBERS, []);

      // "a" matches both Alice and Carol; only the top result is toggled.
      query.value = "a";
      toggleFiltered();

      expect(selectedIds.value).toEqual(["alice"]);
    });

    it("leaves the other matching members untouched", () => {
      const { query, selectedIds, toggleFiltered } = setup(DEFAULT_MEMBERS, ["bob"]);

      query.value = "a";
      toggleFiltered();

      expect(selectedIds.value).toEqual(["bob", "alice"]);
    });

    it("removes the first match when it is already selected", () => {
      const { query, selectedIds, toggleFiltered } = setup(DEFAULT_MEMBERS, ["alice"]);

      query.value = "a";
      toggleFiltered();

      expect(selectedIds.value).toEqual([]);
    });

    it("clears the query after toggling", () => {
      const { query, toggleFiltered } = setup(DEFAULT_MEMBERS, []);

      query.value = "bob";
      toggleFiltered();

      expect(query.value).toBe("");
    });
  });
});
