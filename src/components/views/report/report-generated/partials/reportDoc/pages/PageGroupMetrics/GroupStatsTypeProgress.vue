<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import { getMetrics } from "@/analysis/analysisRegistry.js";
import { palette } from "@/utils/palette.js";

import GroupStatsRow from "./GroupStatsRow.vue";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // Raw group-level metrics, shaped like `getGroupLevelMetrics` (metrics and
  // `rawValuesById`). Only the first row is read: a group has one graph.
  snaFlattenedMetrics: { type: Object, default: () => ({}) },
  // Preference type, selects the per-type labels and bar color below.
  typeOfSna: { type: String, default: "likes" },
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
const accentColor = computed(() => (props.typeOfSna === "likes" ? palette.accent : palette.reject));

const rows = computed(() =>
  networkMetrics.map(({ id, extendedLabel }) => {
    const value = Number(props.snaFlattenedMetrics[id]);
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
