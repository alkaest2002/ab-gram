<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------

// --- Constants ----------

// --- Props --------------
defineProps({
  // Per-node metadata. Each entry is drawn as a circle labeled with its id.
  nodes: { type: Array, default: () => [] },
  // Whether that node's circle is in the selected (filled) state.
  isOn: { type: Function, required: true },
  // Classes for a selected circle. The resting state is shared.
  onClass: { type: String, default: "" },
  // Inline style for a selected circle, when the fill is not a class.
  onStyle: { type: [Object, String], default: null },
  // Whether a regeneration is running: the circles are not clickable.
  disabled: { type: Boolean, default: false },
});

// --- Model --------------

// --- Emits --------------
defineEmits(["toggle"]);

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
  <div class="flex flex-wrap gap-2">
    <button
      v-for="node in nodes"
      :key="node.id"
      type="button"
      class="inline-flex size-6 items-center justify-center rounded-full border text-micro font-semibold leading-none transition-all hover:opacity-80 disabled:opacity-50"
      :class="isOn(node.id) ? onClass : 'border-line bg-canvas text-muted'"
      :style="isOn(node.id) ? onStyle : undefined"
      :title="node.id"
      :aria-pressed="isOn(node.id)"
      :disabled="disabled"
      @click="$emit('toggle', node.id)"
    >
      {{ node.id }}
    </button>
  </div>
</template>
