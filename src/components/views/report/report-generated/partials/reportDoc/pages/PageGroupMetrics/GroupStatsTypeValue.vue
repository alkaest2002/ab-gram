<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import GroupStatsRow from "./GroupStatsRow.vue";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // Raw group-level metrics, shaped like `getGroupLevelMetrics` (metrics and
  // `rawValuesById`). Only the first row is read: a group has one graph.
  snaFlattenedMetrics: { type: Object, default: () => ({}) },
  // Preference type, selects the per-type labels below.
  typeOfSna: { type: String, default: "likes" },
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
const typeOfPreference = computed(() => (props.typeOfSna === "dislikes" ? "Rifiuti" : "Scelte"));
const typeOfMutualPreference = computed(() =>
  props.typeOfSna === "dislikes" ? "Coppie con rifiuto reciproco" : "Coppie con scelta reciproca",
);

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
const round = (value) => Math.round(Number(value ?? 0));

// --- Expose -------------
</script>
<template>
  <tbody class="font-display text-report-figure font-bold text-ink whitespace-nowrap">
    <GroupStatsRow :label="`Membri · ${typeOfPreference} · ${typeOfMutualPreference}`"
      >{{ round(snaFlattenedMetrics.numberOfNodes) }} ·
      {{ round(snaFlattenedMetrics.numberOfEdges) }} ·
      {{ round(snaFlattenedMetrics.numberOfMutualPairs) }}</GroupStatsRow
    >
  </tbody>
</template>
