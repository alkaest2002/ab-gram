<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import { getMetrics } from "@/analysis/common/metricsRegistry.js";

import GroupStatsRow from "./GroupStatsRow.vue";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // Flattened group-level SNA metrics drawn as progress bars.
  snaMetrics: { type: Object, required: true },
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
  "globalEfficiency",
  "networkCentralization",
  "networkTransitivity",
  "networkReciprocity",
]);

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
const rows = computed(() =>
  networkMetrics.map(({ id, extendedLabel }) => {
    const value = Number(props.snaMetrics[id]);
    return {
      label: extendedLabel,
      // Fewer than two nodes leaves global efficiency undefined. The bar shows 0%.
      percent: Number.isFinite(value) ? value * 100 : 0,
    };
  }),
);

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
