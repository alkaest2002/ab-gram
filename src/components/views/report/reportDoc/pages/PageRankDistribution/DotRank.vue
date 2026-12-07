<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // One rank bucket: title, shared member count, and display value.
  rank: { type: Object, required: true },
  // Fill styles indexed by how many members share the rank.
  rankShades: { type: Array, required: true },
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
  <span
    :title="rank.title"
    class="relative m-[0.8mm] flex size-[4.2mm] shrink-0 items-center justify-center rounded-full border font-mono text-report-micro font-semibold leading-none tabular-nums transition-colors"
    :class="rank.memberCount === 1 ? 'border-ink/40' : 'border-transparent'"
    :style="rankShades[rank.memberCount - 1]"
  >
    <svg
      aria-hidden="true"
      viewBox="-13 -13 26 26"
      class="pointer-events-none absolute top-1/2 left-1/2 size-[5.46mm] -translate-x-1/2 -translate-y-1/2 text-ink"
      stroke="currentColor"
      stroke-width="0.58"
    >
      <line
        v-for="n in rank.memberCount"
        :key="n"
        x1="0"
        y1="-10"
        x2="0"
        y2="-13"
        :transform="`rotate(${((n - 1) * 360) / rank.memberCount})`"
      />
    </svg>
    {{ rank.label }}
  </span>
</template>
