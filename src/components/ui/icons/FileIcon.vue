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
    class="shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M7 3.5h7l4 4v13H7z" />
    <path d="M14 3.5V8h4" />
  </svg>
</template>
