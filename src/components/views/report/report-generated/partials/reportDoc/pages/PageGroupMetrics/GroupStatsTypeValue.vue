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
  // Flattened group-level SNA metrics shown as single values.
  snaMetrics: { type: Object, required: true },
  // Preference type. Selects the per-type labels.
  typeOfSna: String,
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
      >{{ round(snaMetrics.numberOfNodes) }} · {{ round(snaMetrics.numberOfEdges) }} ·
      {{ round(snaMetrics.numberOfMutualPairs) }}</GroupStatsRow
    >
  </tbody>
</template>
