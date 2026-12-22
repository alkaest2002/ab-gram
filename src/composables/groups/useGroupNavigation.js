// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useGroupNavigation — step navigation events for the group wizard.
 *
 * Scope: the canonical list of wizard step names (`GROUP_STEPS`) and the two
 * navigation actions shared by every step component: `goToStep`, which emits
 * `group-go-to-step` only for a known step (a typo is silently ignored rather
 * than navigating to a component the wizard does not render), and
 * `restartApp`, which emits `group-restart-app` and then requests the first step.
 * The caller passes its own `emit`, so events bubble from the component that
 * triggered them.
 *
 * Out of scope: the wizard's current-step state and rendering (owned by the
 * parent that listens for these events), step validation, and any persistence
 * of progress.
 */

/** Named constants for the group steps. */
export const GROUP_STEPS = Object.freeze({
  CREATE_PROJECT: "createProject",
  IMPORT_PROJECT: "importProject",
  LOAD_MEMBERS: "loadMembers",
  MANAGE_MEMBERS: "manageMembers",
  SET_PREFERENCES: "setPreferences",
  SUMMARIZE_DATA: "summarizeData",
});

/** @typedef {(typeof GROUP_STEPS)[keyof typeof GROUP_STEPS]} GroupStep */

/**
 * Shared group step navigation.
 *
 * @param {(event: string, payload?: GroupStep) => void} emit
 *   The Vue emit function.
 * @returns {{
 *   goToStep: (componentName: GroupStep) => void,
 *   restartApp: () => void,
 * }}
 */
export function useGroupNavigation(emit) {
  /**
   * Emit `group-go-to-step` for a known step.
   *
   * Unknown names are ignored rather than emitted, so a typo cannot navigate
   * the wizard to a component it does not render.
   *
   * @param {GroupStep} componentName
   * @returns {void}
   */
  function goToStep(componentName) {
    if (Object.values(GROUP_STEPS).includes(componentName)) {
      emit("group-go-to-step", componentName);
    }
  }

  /**
   * Emit `group-restart-app`, then go to the first step.
   *
   * @returns {void}
   */
  function restartApp() {
    emit("group-restart-app");
    goToStep(GROUP_STEPS.CREATE_PROJECT);
  }

  return {
    goToStep,
    restartApp,
  };
}
