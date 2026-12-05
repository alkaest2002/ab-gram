// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useDisclosure — open/closed state for overlays and collapsible panels.
 *
 * Scope: a single boolean `isOpen` with `open`/`close`/`toggle` controls, plus
 * the two behaviors every overlay in the app needs: a window-level
 * Escape-to-close handler, and optional body scroll locking (toggling the
 * `overflow-hidden` class on `<body>` while open, removed on unmount). A
 * `canClose` guard lets callers veto closing — including via Escape — while,
 * for example, a form is mid-submit.
 *
 * Out of scope: focus trapping, click-outside detection, ARIA wiring, and
 * rendering — this composable manages state and global side effects only;
 * the component owns the markup and accessibility attributes.
 */

import { onBeforeUnmount, onMounted, ref, watch } from "vue";

/**
 * Open/closed state of a collapsible overlay, with Escape-to-close and optional body scroll locking.
 *
 * @param {boolean} [initialValue=false]
 * @param {{
 *   canClose?: () => boolean,
 *   lockScroll?: boolean,
 * }} [options]
 *   `canClose` is checked before closing (including via Esc); when it returns
 *   `false`, `close()` and `toggle()` leave the panel open. `lockScroll` toggles
 *   the `overflow-hidden` class on `<body>` when `isOpen` changes and removes it
 *   on unmount (defaults to `true`). Starting open does not apply the class.
 * @returns {{
 *   isOpen: import("vue").Ref<boolean>,
 *   open: () => void,
 *   close: () => void,
 *   toggle: () => void,
 * }}
 */
export function useDisclosure(
  initialValue = false,
  { canClose = () => true, lockScroll = true } = {},
) {
  const isOpen = ref(initialValue);

  const open = () => (isOpen.value = true);
  const close = () => {
    if (!canClose()) return;
    isOpen.value = false;
  };
  const toggle = () => (isOpen.value ? close() : open());

  /** @param {KeyboardEvent} event */
  function handleKeydown(event) {
    if (event.key === "Escape") close();
  }

  if (lockScroll) {
    watch(isOpen, (open) => document.body.classList.toggle("overflow-hidden", open));
  }

  onMounted(() => window.addEventListener("keydown", handleKeydown));
  onBeforeUnmount(() => {
    window.removeEventListener("keydown", handleKeydown);
    if (lockScroll) document.body.classList.remove("overflow-hidden");
  });

  return { isOpen, open, close, toggle };
}
