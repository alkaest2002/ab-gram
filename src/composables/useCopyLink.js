// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useCopyLink — clipboard copy with transient "copied" feedback.
 *
 * Scope: copying a single, fixed string (by default the site origin) to the
 * clipboard via the async Clipboard API, and exposing a `copied` ref that
 * turns `true` for two seconds after a successful copy so a button can swap
 * its label. The pending timer is cleared on unmount, and repeated clicks
 * restart it instead of stacking.
 *
 * Out of scope: non-secure-context fallbacks (`document.execCommand`), copying
 * reactive or changing text (the string is captured once per call site), and
 * any UI — callers render their own feedback from `copied`.
 */

import { onBeforeUnmount, ref } from "vue";

// Timeout for the "copied" state, in milliseconds.
const TIMEOUT = 2000;

/**
 * Copy a link to the clipboard and track a short "copied" state.
 *
 * @param {string} [text=window.location.origin] - The text to copy. Evaluated
 *   at the call site when omitted, so the default requires a browser global.
 * @returns {{ copied: import("vue").Ref<boolean>, copyLink: () => Promise<void> }}
 */
export function useCopyLink(text = window.location.origin) {
  const copied = ref(false);
  /** @type {ReturnType<typeof setTimeout> | null} */
  let copyTimer = null;

  onBeforeUnmount(() => clearTimeout(copyTimer));

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard API needs a secure context (https or localhost). Without it
      // there's no reliable fallback, so leave the button label unchanged.
      return;
    }

    copied.value = true;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => (copied.value = false), TIMEOUT);
  }

  return { copied, copyLink };
}
