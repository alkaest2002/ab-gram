<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------

// --- Constants ----------

// --- Props --------------
defineProps({
  // Injected SVG markup for the member's ego network.
  svg: { type: String, default: "" },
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
  <div class="top-band flex flex-col">
    <div class="ego-svg min-h-0 flex-1 overflow-hidden" v-html="svg"></div>
  </div>
</template>

<style scoped>
/* Top band: 62% of the content cell. */
.top-band {
  flex: 0 0 62%;
  min-height: 0;
}

/* The SVG is injected via v-html, so it has no scoped attribute; :deep reaches
   it from the .ego-svg wrapper and lets it fill the band. */
.ego-svg :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
