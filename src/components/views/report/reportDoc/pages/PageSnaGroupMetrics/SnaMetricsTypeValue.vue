<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";
import SnaMetricsRow from "./SnaMetricsRow.vue";

// --- Props --------------
const props = defineProps({ metrics: { type: Object, required: true }, typeOfSna: String });

// --- Emits --------------

// --- Routers ------------

// --- Stores -------------

// --- State --------------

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
</script>
<template>
  <tbody class="font-display text-report-figure font-bold text-ink whitespace-nowrap">
    <SnaMetricsRow :label="`Membri · ${typeOfPreference} · ${typeOfMutualPreference}`"
      >{{ round(metrics.numberOfNodes) }} · {{ round(metrics.numberOfEdges) }} ·
      {{ round(metrics.numberOfMutualPairs) }}</SnaMetricsRow
    >
  </tbody>
</template>
