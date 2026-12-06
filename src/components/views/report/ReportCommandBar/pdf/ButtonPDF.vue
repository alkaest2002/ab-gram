<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------

// --- Constants ----------
const commandButtonClass =
  "inline-flex size-11 items-center justify-center rounded-full bg-(--command-surface) shadow-lg backdrop-blur-md";

// --- Props --------------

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
function printReport() {
  window.print();
}

// --- Expose -------------
</script>

<template>
  <button
    type="button"
    :class="commandButtonClass"
    aria-label="Genera PDF"
    title="Genera PDF"
    @click="printReport"
  >
    <span class="text-xs leading-none font-semibold tracking-wide text-canvas">PDF</span>
  </button>
</template>
