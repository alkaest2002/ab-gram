// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * Selection state for a single preference category (likes or dislikes).
 *
 * The selected ids are read from and written to `modelValue` directly, so the
 * parent stays the single source of truth. Kept as a composable so the toggle
 * and keyboard-toggle rules are unit-testable without mounting a component.
 *
 * @param {object} options
 * @param {import('vue').Ref<string>} options.query - The search query text.
 * @param {import('vue').Ref<Array<{ id: string }>>} options.filteredMembers - Members shown by the current filter.
 * @param {import('vue').Ref<string[]>} options.modelValue - The selected member ids (v-model source).
 * @returns {{
 *   selectedIds: import('vue').Ref<string[]>,
 *   toggle: (member: { id: string }) => void,
 *   toggleFiltered: () => void,
 * }}
 */
export function useGroupPreferencesSelection({ query, filteredMembers, modelValue }) {
  // The selected member ids, read from and written to `modelValue`.
  const selectedIds = modelValue;

  /** @param {{ id: string }} member */
  function toggle(member) {
    const current = selectedIds.value;
    selectedIds.value = current.includes(member.id)
      ? current.filter((id) => id !== member.id)
      : [...current, member.id];
  }

  function toggleFiltered() {
    // An empty query, or a query with no matches, selects nobody.
    if (query.value.trim() === "") return;
    if (filteredMembers.value.length === 0) return;

    // One match at a time (the Enter handler calls this). Toggling only the
    // first result keeps preference order under the user's control.
    toggle(filteredMembers.value[0]);

    // Clear the query after toggling.
    query.value = "";
  }

  return { selectedIds, toggle, toggleFiltered };
}
