// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { computed } from "vue";

/**
 * Selection state for a single preference category (likes or dislikes).
 *
 * Both interactions share the same v-model contract: the selected ids are read
 * from `modelValue` and written back through `emit("update:modelValue")`, so the
 * parent stays the single source of truth. Kept as a composable so the toggle
 * and keyboard-toggle rules are unit-testable without mounting a component.
 *
 * @param {object} options
 * @param {import('vue').Ref<string>} options.query - The search query text.
 * @param {import('vue').Ref<Array<{ id: string }>>} options.filteredMembers - Members shown by the current filter.
 * @param {import('vue').Ref<string[]>} options.modelValue - The selected member ids (v-model source).
 * @param {(event: "update:modelValue", value: string[]) => void} options.emit - The component's emit function.
 * @returns {{
 *   selectedIds: import('vue').WritableComputedRef<string[]>,
 *   toggle: (member: { id: string }) => void,
 *   toggleFiltered: () => void,
 * }}
 */
export function useGroupPreferencesSelection({ query, filteredMembers, modelValue, emit }) {
  // The selected member ids, read from and written to `modelValue`.
  const selectedIds = computed({
    get: () => modelValue.value ?? [],
    set: (value) => emit("update:modelValue", value),
  });

  /** @param {{ id: string }} member */
  function toggle(member) {
    const current = selectedIds.value;
    selectedIds.value = current.includes(member.id)
      ? current.filter((id) => id !== member.id)
      : [...current, member.id];
  }

  function toggleFiltered() {
    // If the query is empty, clear the filtered members and exit.
    if (query.value.trim() === "") return;

    // If there are no filtered members, exit.
    if (filteredMembers.value.length === 0) return;

    // One match at a time (the Enter handler calls this). Toggling only the
    // first result keeps preference order under the user's control.
    toggle(filteredMembers.value[0]);

    // Clear the query after toggling.
    query.value = "";
  }

  return { selectedIds, toggle, toggleFiltered };
}
