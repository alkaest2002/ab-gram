<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { useId } from "vue";

// --- Constants ----------
// Layout classes written out in full so Tailwind sees them.
const LAYOUT_CLASSES = Object.freeze({
  top: "flex-col-reverse",
  bottom: "flex-col",
  left: "flex-row-reverse",
  right: "flex-row",
});

// Track/thumb sizes, written out in full so Tailwind sees them.
// The thumb (`after:`) is taller than the track, so it pokes out above and
// below the rail. `peer-checked:after:translate-x-full` slides it by its own width.
const SIZE_CLASSES = Object.freeze({
  sm: "h-2 w-9 after:size-4",
  md: "h-4 w-11 after:size-8",
});

// --- Props --------------
defineProps({
  /** Where the label sits relative to the switch. */
  labelPosition: {
    type: String,
    default: "right",
    validator: (value) => ["top", "bottom", "left", "right"].includes(value),
  },
  /** Whether the toggle is disabled (non-interactive and dimmed). */
  disabled: { type: Boolean, default: false },
  /** Switch size. */
  size: {
    type: String,
    default: "md",
    validator: (value) => ["sm", "md"].includes(value),
  },
});

// --- Model --------------
/** Whether the toggle is on. Bound with `v-model`. */
const modelChecked = defineModel({ type: Boolean, default: false });

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
// Unique per instance, so the field is identifiable and instances never collide.
const inputName = useId();

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <label
    class="inline-flex items-center gap-2"
    :class="[
      LAYOUT_CLASSES[labelPosition],
      disabled ? 'cursor-not-allowed! opacity-50' : 'cursor-pointer',
    ]"
  >
    <input
      v-model="modelChecked"
      type="checkbox"
      :name="inputName"
      class="peer sr-only"
      :disabled="disabled"
      role="switch"
    />

    <span
      aria-hidden="true"
      class="relative inline-flex shrink-0 rounded-full bg-line transition-colors after:absolute after:inset-s-0.5 after:top-1/2 after:-translate-y-1/2 after:rounded-full after:bg-canvas after:border after:border-muted/50 after:shadow-sm after:transition-transform peer-checked:bg-ink peer-checked:after:border-ink peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full"
      :class="SIZE_CLASSES[size]"
    ></span>

    <span class="select-none text-sm font-medium text-ink">
      <slot />
    </span>
  </label>
</template>
