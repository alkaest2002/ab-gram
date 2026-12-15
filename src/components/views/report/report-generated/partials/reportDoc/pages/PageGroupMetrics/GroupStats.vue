<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import GroupStatsTypeDistribution from "./GroupStatsTypeDistribution.vue";
import GroupStatsTypeProgress from "./GroupStatsTypeProgress.vue";
import GroupStatsTypeValue from "./GroupStatsTypeValue.vue";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // Raw group-level metrics, shaped like `getGroupLevelMetrics` (metrics and
  // `rawValuesById`). Only the first row is read: a group has one graph.
  snaMetrics: { type: Object, default: () => ({}) },
  // Raw complementary Moreno metrics, shaped like `getGroupLevelMetrics`.
  morenoMetrics: { type: Object, default: () => ({}) },
  // Preference type, selects the per-type labels below.
  typeOfSna: { type: String, default: "likes" },
  // Accent color for the progress bars.
  accentColor: { type: String, default: "" },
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
const metrics = computed(() => {
  const values = props.snaMetrics?.rawValuesById?.[0] ?? [];
  return Object.fromEntries(
    (props.snaMetrics?.metrics ?? []).map((key, i) => [key, values[i] ?? 0]),
  );
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <div class="sna-stats pt-1">
    <table class="w-full text-left">
      <GroupStatsTypeValue :sna-metrics="metrics" :type-of-sna="typeOfSna" />
      <GroupStatsTypeDistribution :sna-metrics="metrics" />
      <GroupStatsTypeProgress
        :sna-metrics="metrics"
        :moreno-metrics="morenoMetrics"
        :type-of-sna="typeOfSna"
        :accent-color="accentColor"
      />
    </table>
  </div>
</template>

<style scoped>
/* Stats band: 40% of the content cell. */
.sna-stats {
  flex: 0 0 40%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
