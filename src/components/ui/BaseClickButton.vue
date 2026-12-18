<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

// --- Constants ----------
// Classes written out in full: Tailwind doesn't see ones built by interpolation.
const VARIANT_CLASSES = Object.freeze({
  solid: "btn-solid",
  outline: "btn-outline",
  red: "btn-red",
});

// --- Props --------------
const props = defineProps({
  // Native button `type` attribute.
  type: { type: String, default: "button" },
  // Visual style (`solid`, `outline`, or `red`).
  buttonVariant: {
    type: String,
    default: "solid",
    validator: (value) => ["solid", "outline", "red"].includes(value),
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
const classes = computed(() => ["btn", VARIANT_CLASSES[props.buttonVariant]]);

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <button :type="type" :class="classes">
    <slot name="icon" />
    <slot />
  </button>
</template>
