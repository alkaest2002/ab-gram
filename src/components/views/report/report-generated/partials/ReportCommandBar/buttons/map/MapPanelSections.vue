<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import { RouterLink } from "vue-router";

// --- Constants ----------
const ALL_SECTIONS = Object.freeze([
  Object.freeze({ label: "Nominativi", hash: "#listOfMembers" }),
  Object.freeze({ label: "Scelte e rifiuti espressi", hash: "#listOfGivenPreferences" }),
  Object.freeze({ label: "Scelte e rifiuti ricevuti", hash: "#listOfReceivedPreferences" }),
  Object.freeze({ label: "Rete delle scelte", hash: "#likesNetwork" }),
  Object.freeze({ label: "Rete dei rifiuti", hash: "#dislikesNetwork" }),
  Object.freeze({ label: "Legami sociometrici", hash: "#edgeTypes" }),
  Object.freeze({ label: "Strutture interne", hash: "#snaStructures" }),
  Object.freeze({ label: "Membri", hash: null }),
  Object.freeze({ label: "Sintesi", hash: "#summary" }),
  Object.freeze({ label: "Distribuzione ranghi", hash: "#rankDistribution" }),
  Object.freeze({ label: "Glossario", hash: "#glossary" }),
]);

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
  return ALL_SECTIONS.filter(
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
