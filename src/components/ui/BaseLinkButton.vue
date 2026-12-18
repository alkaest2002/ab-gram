<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import { RouterLink } from "vue-router";

// --- Constants ----------
// Classes written out in full: Tailwind doesn't see ones built by interpolation.
const VARIANT_CLASSES = Object.freeze({
  solid: "btn-solid",
  outline: "btn-outline",
  red: "btn-red",
});

// --- Props --------------
const props = defineProps({
  /** Internal route. Renders a `RouterLink`. Ignored when `href` is set. */
  to: { type: [String, Object], default: null },
  /** External or file URL. Renders an `<a>`. */
  href: { type: String, default: null },
  // Replace the current history entry instead of pushing a new one.
  replace: { type: Boolean, default: false },
  // Anchor `target`, used only when `href` is set.
  target: { type: String, default: null },
  // Anchor `rel`, used only when `href` is set.
  rel: { type: String, default: null },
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

// An href is a real link. `to` stays a router link. Otherwise fall back to a
// button so callers that omit both still get a clickable control.
const tag = computed(() => {
  if (props.href) return "a";
  if (props.to) return RouterLink;
  return "button";
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <component
    :is="tag"
    :href="href || undefined"
    :to="!href && to ? to : undefined"
    :replace="!href && to ? replace : undefined"
    :target="href ? target || undefined : undefined"
    :rel="href ? rel || undefined : undefined"
    :class="classes"
  >
    <slot name="icon" />
    <slot />
  </component>
</template>
