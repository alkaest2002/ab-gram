<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------

// --- Constants ----------

// --- Props --------------
defineProps({
  // Whether the enter transition also runs on the initial render.
  appear: {
    type: Boolean,
    default: false,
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

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <!-- Enter-only fade and a slight rise (`translate-y-1`). No leave classes, so
         the outgoing element is removed immediately and two transitions on
         different parts of the tree can never race each other. -->
  <Transition
    :appear="appear"
    enter-active-class="transition duration-200 ease-out motion-reduce:transition-none"
    enter-from-class="opacity-0 motion-safe:translate-y-1"
  >
    <slot />
  </Transition>
</template>
