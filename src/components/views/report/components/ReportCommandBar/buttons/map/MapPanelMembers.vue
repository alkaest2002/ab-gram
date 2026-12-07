<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { RouterLink } from "vue-router";

// --- Constants ----------

// --- Props --------------
defineProps({
  // Members listed as jump targets in the command bar.
  members: { type: Array, required: true },
});

// --- Model --------------

// --- Emits --------------
const emit = defineEmits(["select", "back"]);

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
  <button
    type="button"
    class="mb-1 rounded-xl px-2 py-1 text-xs text-canvas hover:bg-canvas/10"
    @click="emit('back')"
  >
    <span aria-hidden="true">‹</span> Indice del report
  </button>
  <ul aria-label="Membri" class="grid grid-cols-5 gap-1">
    <li v-for="member in members" :key="member.id" class="text-center text-xs text-canvas">
      <RouterLink
        :to="{ hash: `#member${member.id}` }"
        :title="member.name"
        :aria-label="`Membro ${member.id}: ${member.name}`"
        class="block rounded-lg bg-canvas/5 py-1.5 hover:bg-canvas/10 focus-visible:bg-canvas/15"
        @click="emit('select')"
      >
        {{ member.id }}
      </RouterLink>
    </li>
  </ul>
</template>
