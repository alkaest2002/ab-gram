<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { nextTick, ref, useTemplateRef } from "vue";
import MapPanelSections from "./MapPanelSections.vue";
import MapPanelMembers from "./MapPanelMembers.vue";

// --- Constants ----------

// --- Props --------------
defineProps({
  // Report members payload used to build the jump lists.
  membersData: { type: Object, required: true },
});

// --- Model --------------

// --- Emits --------------
const emit = defineEmits(["select"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------
const panel = useTemplateRef("panel");

// --- State --------------
const showingMembers = ref(false);

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
async function switchView(toMembers) {
  showingMembers.value = toMembers;
  await nextTick();
  panel.value?.querySelector("button")?.focus();
}

// --- Expose -------------
</script>

<template>
  <nav
    id="report-toc"
    ref="panel"
    :aria-label="showingMembers ? 'Membri' : 'Indice del report'"
    :class="showingMembers ? 'w-48' : 'w-38'"
    class="absolute bottom-full left-1/2 mb-2 max-h-[calc(100dvh-5.25rem)] -translate-x-1/2 overflow-y-auto rounded-2xl bg-(--command-surface) p-1.5 font-medium shadow-lg print:hidden"
  >
    <MapPanelMembers
      v-if="showingMembers"
      :members="membersData.members"
      @back="switchView(false)"
      @select="emit('select')"
    />
    <MapPanelSections
      v-else
      :members-data="membersData"
      @show-members="switchView(true)"
      @select="emit('select')"
    />
  </nav>
</template>
