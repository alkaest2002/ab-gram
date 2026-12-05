<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { onActivated, onDeactivated, useTemplateRef } from "vue";

// --- Constants ----------

// --- Props --------------

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------
const rootEl = useTemplateRef("rootEl");

// --- State --------------

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------
onActivated(fadeIn);
onDeactivated(() => window.scrollTo(0, 0));

// --- Methods ------------
function fadeIn() {
  // Return early if motion is reduced.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Get element or return if not available.
  const el = rootEl.value;
  if (!el) return;

  // Trick to replay the fade-in animation.
  el.classList.remove("animate-fade-in");
  void el.offsetWidth;
  el.classList.add("animate-fade-in");
}

// --- Expose -------------
</script>

<template>
  <div ref="rootEl">
    <slot />
  </div>
</template>
