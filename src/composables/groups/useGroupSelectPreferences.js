// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useGroupSelectPreferences — toggle logic for one preference category
 * (`useGroupPreferencesSelection`).
 *
 * Scope: the selection rules for a single preference list (likes *or*
 * dislikes) during the "set preferences" wizard step. `toggle` adds or removes
 * one member id; `toggleFiltered` implements the Enter-key flow on the search
 * box — it toggles only the first result of a non-empty query (keeping the
 * user in control of preference order) and then clears the query. Selected
 * ids are read from and written to the `modelValue` ref directly, so the
 * parent component remains the single source of truth (v-model pass-through).
 * Extracted as a composable chiefly so these rules are unit-testable without
 * mounting a component.
 *
 * Out of scope: the search itself (see `useGroupSearchMembers`), cross-category
 * constraints (e.g. liking and disliking the same member), persistence, and
 * rendering of the checklist.
 */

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
