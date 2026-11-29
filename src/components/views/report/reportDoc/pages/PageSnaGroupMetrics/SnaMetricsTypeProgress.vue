<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";
import SnaMetricsRow from "./SnaMetricsRow.vue";

// --- Props --------------
const props = defineProps({
  metrics: { type: Object, required: true },
  morenoMetrics: Object,
  typeOfSna: String,
  accentColor: String,
});

// --- Emits --------------

// --- Routers ------------

// --- Stores -------------

// --- State --------------

// --- Composables --------

// --- Computed -----------
const rows = computed(() => {
  const dislikes = props.typeOfSna === "dislikes";
  return [
    ["Densità della rete", props.metrics.networkDensity],
    ["Frammentazione della rete", props.metrics.networkFragmentation],
    ["Centralizzazione della rete", props.metrics.networkCentralization],
    ["Transitività della rete", props.metrics.networkTransitivity],
    ["Reciprocità della rete", props.metrics.networkReciprocity],
    [
      dislikes ? "Indice di conflitto" : "Indice di coesione",
      props.morenoMetrics?.rawValuesById?.[0]?.[dislikes ? 2 : 0],
    ],
  ].map(([label, value]) => ({ label, percent: Number(value ?? 0) * 100 }));
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
</script>
<template>
  <tbody>
    <SnaMetricsRow v-for="{ label, percent } in rows" :key="label" :label="label">
      <div class="font-display text-[12pt] font-bold text-ink whitespace-nowrap">
        {{ percent.toFixed(1).replace(".", ",") }}%
      </div>
      <div class="mt-[0.75mm] h-0.5 w-full overflow-hidden rounded-full bg-line">
        <div
          class="h-full rounded-full"
          :style="{
            width: `${Math.max(0, Math.min(100, percent))}%`,
            backgroundColor: accentColor,
          }"
        ></div>
      </div>
    </SnaMetricsRow>
  </tbody>
</template>
