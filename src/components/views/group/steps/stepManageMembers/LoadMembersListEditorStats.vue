<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  /** Total number of members. */
  membersCount: {
    type: Number,
    default: 0,
  },
  /** Blank and duplicate name counts from the shared member helpers. */
  nameIssues: {
    type: Object,
    default: () => ({ emptyNamesCount: 0, duplicateNamesCount: 0 }),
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
const duplicatedNamesCount = computed(() => props.nameIssues.duplicateNamesCount ?? 0);
const emptyNamesCount = computed(() => props.nameIssues.emptyNamesCount ?? 0);

// Issue counts read red when they need attention, muted once they're resolved.
// Members is the baseline and always reads ink.
const duplicatedTone = computed(() =>
  duplicatedNamesCount.value > 0 ? "text-reject" : "text-muted",
);
const emptyTone = computed(() => (emptyNamesCount.value > 0 ? "text-reject" : "text-muted"));

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <dl
    class="grid grid-cols-1 divide-y divide-line rounded-lg border border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0"
  >
    <!-- Persone: a filled dot, the baseline reading of the group's size. -->
    <div class="flex flex-col px-5 py-4">
      <dt class="eyebrow order-2 mt-2">Persone</dt>
      <dd class="order-1 flex items-center gap-2.5 text-ink">
        <span
          class="grid size-9 shrink-0 place-items-center rounded-lg border border-line text-ink"
        >
          <svg class="size-5" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="6.5" fill="currentColor" />
          </svg>
        </span>
        <span class="font-mono text-2xl leading-none font-semibold">
          {{ membersCount }}
        </span>
      </dd>
    </div>

    <!-- Nomi duplicati: two overlapping marks — the same name twice. -->
    <div class="flex flex-col px-5 py-4">
      <dt class="eyebrow order-2 mt-2">Nomi duplicati</dt>
      <dd class="order-1 flex items-center gap-2.5" :class="duplicatedTone">
        <span class="grid size-9 shrink-0 place-items-center rounded-lg border border-line">
          <svg
            class="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            aria-hidden="true"
          >
            <circle cx="10" cy="12" r="5.5" />
            <circle cx="14" cy="12" r="5.5" />
          </svg>
        </span>
        <span class="font-mono text-2xl leading-none font-semibold">
          {{ duplicatedNamesCount }}
        </span>
      </dd>
    </div>

    <!-- Nomi vuoti: a dashed, hollow circle — the graph's mark for absence. -->
    <div class="flex flex-col px-5 py-4">
      <dt class="eyebrow order-2 mt-2">Nomi vuoti</dt>
      <dd class="order-1 flex items-center gap-2.5" :class="emptyTone">
        <span class="grid size-9 shrink-0 place-items-center rounded-lg border border-line">
          <svg
            class="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-dasharray="3 3.5"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="6.5" />
          </svg>
        </span>
        <span class="font-mono text-2xl leading-none font-semibold">
          {{ emptyNamesCount }}
        </span>
      </dd>
    </div>
  </dl>
</template>
