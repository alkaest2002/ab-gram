<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { getMetrics } from "@/analysis/common/metricsRegistry.js";
import { readMetricIndex } from "@/analysis/common/statsHelpers";
import { computed } from "vue";
import GroupStatsRow from "./GroupStatsRow.vue";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // Flattened group-level SNA metrics drawn as progress bars.
  snaMetrics: { type: Object, required: true },
  // Complementary Moreno metrics drawn alongside the SNA bars.
  morenoMetrics: Object,
  // Preference type. Selects the per-type labels.
  typeOfSna: String,
  // Accent color for the progress bars.
  accentColor: String,
});

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
const networkMetrics = getMetrics([
  "networkDensity",
  "networkFragmentation",
  "networkCentralization",
  "networkTransitivity",
  "networkReciprocity",
]);

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
const rows = computed(() => {
  const dislikes = props.typeOfSna === "dislikes";
  const [metric] = getMetrics([dislikes ? "conflict" : "cohesion"]);
  const index = readMetricIndex(props.morenoMetrics, metric.id);
  return [
    ...networkMetrics.map(({ id, extendedLabel }) => [extendedLabel, props.snaMetrics[id]]),
    [metric.extendedLabel, props.morenoMetrics?.rawValuesById?.[0]?.[index]],
  ].map(([label, value]) => ({ label, percent: Number(value ?? 0) * 100 }));
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>
<template>
  <tbody>
    <GroupStatsRow v-for="{ label, percent } in rows" :key="label" :label="label">
      <div class="font-display text-report-figure font-bold text-ink whitespace-nowrap">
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
    </GroupStatsRow>
  </tbody>
</template>
