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
    xmlns="http://www.w3.org/2000/svg"
    :class="[size, strokeClass, fillClass]"
    class="shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="M15 10V9" />
    <path d="M7.084 14.302a5.12 5.12 0 009.833 0 .24.24 0 00-.235-.302H7.32a.24.24 0 00-.235.302" />
    <path d="M9 10V9" />
    <circle cx="12" cy="12" r="10" />
  </svg>
</template>
