<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------

// --- Constants ----------

// --- Props --------------
defineProps({
  // Tailwind size class applied to the SVG.
  size: { type: String, default: "size-5" },
  // Tailwind fill class applied to the SVG.
  fillClass: { type: String, default: "fill-none" },
  // Tailwind stroke class applied to the SVG.
  strokeClass: { type: String, default: "stroke-current" },
  // SVG stroke width.
  strokeWidth: { type: Number, default: 1.5 },
  // Whether the menu is open. Draws a close glyph instead of the hamburger.
  open: { type: Boolean, default: false },
});

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <svg
    :class="[size, strokeClass, fillClass]"
    viewBox="0 0 24 24"
    fill="none"
    :stroke-width="strokeWidth"
    aria-hidden="true"
  >
    <path v-if="open" d="M6 6l12 12M18 6L6 18" />
    <path v-else d="M4 7h16M4 12h16M4 17h16" />
  </svg>
</template>
