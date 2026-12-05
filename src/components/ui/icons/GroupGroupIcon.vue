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
    viewBox="0 0 96 48"
    fill="none"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <g transform="translate(48 10)" class="text-ink">
      <circle r="9" />
      <g transform="scale(1)" fill="currentColor" stroke="none">
        <circle cy="-2.5" r="2.5" />
        <path d="M-5 4.5a5 4 0 0 1 10 0Z" />
      </g>
    </g>
    <g transform="translate(30 38)" class="text-ink">
      <circle r="9" />
      <g transform="scale(1)" fill="currentColor" stroke="none">
        <circle cy="-2.5" r="2.5" />
        <path d="M-5 4.5a5 4 0 0 1 10 0Z" />
      </g>
    </g>
    <g transform="translate(66 38)" class="text-ink">
      <circle r="9" />
      <g transform="scale(1)" fill="currentColor" stroke="none">
        <circle cy="-2.5" r="2.5" />
        <path d="M-5 4.5a5 4 0 0 1 10 0Z" />
      </g>
    </g>
  </svg>
</template>
