<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------

// --- Constants ----------
const SIZES = Object.freeze({
  sm: "size-5",
  md: "size-10",
  lg: "size-12",
  xl: "size-18",
});

// --- Props --------------
defineProps({
  // Spinner size (`sm`, `md`, `lg`, or `xl`).
  size: {
    type: String,
    default: "md",
    validator: (value) => ["sm", "md", "lg", "xl"].includes(value),
  },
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
  <div role="status" class="inline-flex flex-col items-center gap-4 text-center">
    <span
      aria-hidden="true"
      :class="SIZES[size]"
      class="shrink-0 animate-spin rounded-full bg-[conic-gradient(transparent,var(--color-muted))] mask-[radial-gradient(closest-side,transparent_calc(100%-2px),black_calc(100%-2px))] motion-reduce:[animation-duration:2s]"
    ></span>
    <slot><span class="sr-only">Caricamento in corso…</span></slot>
  </div>
</template>
