<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { useId } from "vue";

// --- Constants ----------
const OPTIONS = Object.freeze([
  Object.freeze({ value: "as-is", label: "Mantieni l'ordine del file" }),
  Object.freeze({ value: "alphabetical", label: "Ordina alfabeticamente" }),
  Object.freeze({ value: "shuffle", label: "Mescola in modo casuale" }),
]);

// --- Props --------------

// --- Model --------------
/**
 * The selected ordering mode. Bound with `v-model`.
 */
const modelSelected = defineModel({
  type: String,
  default: "as-is",
  validator: (value) => ["as-is", "alphabetical", "shuffle"].includes(value),
});

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
// Unique name for the radio group, so multiple instances never share the same
// radio group in the DOM.
const groupName = useId();

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <fieldset class="space-y-2">
    <legend class="eyebrow">Ordinamento dei nominativi</legend>
    <div class="space-y-2">
      <label v-for="option in OPTIONS" :key="option.value" class="flex items-start gap-3">
        <input
          type="radio"
          :name="groupName"
          :value="option.value"
          class="mt-0.5 size-4 shrink-0 accent-accent"
          v-model="modelSelected"
        />
        <span class="text-sm text-muted">{{ option.label }}</span>
      </label>
    </div>
  </fieldset>
</template>
