<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import { RouterLink } from "vue-router";

// --- Constants ----------
const allSections = [
  { label: "Nominativi", hash: "#listOfMembers" },
  { label: "Scelte e rifiuti espressi", hash: "#listOfGivenPreferences" },
  { label: "Scelte e rifiuti ricevuti", hash: "#listOfReceivedPreferences" },
  { label: "Rete delle scelte", hash: "#likesNetwork" },
  { label: "Rete dei rifiuti", hash: "#dislikesNetwork" },
  { label: "Legami sociometrici", hash: "#edgeTypes" },
  { label: "Strutture interne", hash: "#snaStructures" },
  { label: "Membri", hash: null },
  { label: "Sintesi", hash: "#summary" },
  { label: "Distribuzione ranghi", hash: "#rankDistribution" },
  { label: "Glossario", hash: "#glossary" },
];

// --- Props --------------
const props = defineProps({
  // Report members payload used to build the table of contents.
  membersData: { type: Object, required: true },
});

// --- Model --------------

// --- Emits --------------
const emit = defineEmits(["select", "show-members"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
const visibleSections = computed(() => {
  return allSections.filter(
    (section) => section.hash !== "#dislikesNetwork" || !props.membersData.allMembersHaveNoDislikes,
  );
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <ul>
    <li v-for="section in visibleSections" :key="section.label" class="text-xs text-canvas">
      <RouterLink
        v-if="section.hash"
        :to="{ hash: section.hash }"
        class="block rounded-xl px-2 py-1 hover:bg-canvas/10 focus-visible:bg-canvas/15"
        @click="emit('select')"
      >
        {{ section.label }}
      </RouterLink>
      <button
        v-else
        type="button"
        class="flex w-full items-center justify-between rounded-xl px-2 py-1 hover:bg-canvas/10 focus-visible:bg-canvas/15"
        @click="emit('show-members')"
      >
        {{ section.label }} <span aria-hidden="true">›</span>
      </button>
    </li>
  </ul>
</template>
