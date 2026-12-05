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
  /** Heading shown beside the selection count. */
  label: { type: String, required: true },
  /** Which preference the count describes. Drives the empty-state label. */
  preferenceType: {
    type: String,
    required: true,
    validator: (value) => ["likes", "dislikes"].includes(value),
  },
  /** How many members are currently selected for this preference. */
  count: { type: Number, required: true },
  /** Whether the subject declared they expressed no preference of this type. */
  none: { type: Boolean, required: true },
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
const selectedCountLabel = computed(() => {
  if (props.none) return props.preferenceType === "likes" ? "Nessuna scelta" : "Nessun rifiuto";
  if (props.count === 1) return "1 selezionato";
  return `${props.count} selezionati`;
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <div class="flex items-baseline justify-between gap-3">
    <p class="eyebrow">{{ label }}</p>
    <p class="font-mono text-xs text-muted">{{ selectedCountLabel }}</p>
  </div>
</template>
