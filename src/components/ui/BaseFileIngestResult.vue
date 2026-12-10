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
  // Accepted records. `null` hides the success row.
  count: { type: Number, default: null },
  // Failure message. When set, it replaces the success row.
  error: { type: String, default: null },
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
const hasResult = computed(() => props.count !== null && !props.error);

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <div v-if="hasResult || error" class="space-y-3">
    <div
      v-if="hasResult"
      class="flex items-center gap-3 rounded-lg border border-line p-3"
      role="status"
      aria-atomic="true"
    >
      <span
        class="grid size-8 shrink-0 place-items-center rounded-md border border-line text-accent"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" class="size-4 fill-none stroke-current stroke-[1.75]">
          <path d="M5 12.5l4.5 4.5L19 7.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
      <div class="min-w-0 pt-0.5">
        <slot />
      </div>
    </div>

    <div
      v-else-if="error"
      class="flex items-start gap-3 rounded-lg border border-line p-3"
      role="alert"
      aria-atomic="true"
    >
      <span
        class="grid size-8 shrink-0 place-items-center rounded-md border border-line text-reject"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" class="size-4 fill-none stroke-current stroke-[1.75]">
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="8" x2="12" y2="13" stroke-linecap="round" />
          <circle cx="12" cy="16" r="0.5" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <div class="min-w-0 pt-0.5">
        <p class="text-sm font-medium text-ink">Caricamento non riuscito</p>
        <p class="text-sm text-muted">
          <slot name="error">{{ error }}</slot>
        </p>
      </div>
    </div>
  </div>
</template>
