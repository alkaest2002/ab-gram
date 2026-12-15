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
const snaFlattenedMetrics = computed(() => {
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
    <!-- `h-[88%]` plus `h-px` on each row (GroupStatsRow) splits the band
         evenly, leaving a little room at the bottom so the shares stay tight.
         A 1px base makes the leftover height shared, instead of going to the
         tallest rows. -->
    <table class="h-[88%] w-full border-collapse text-left">
      <GroupStatsTypeValue :sna-metrics="snaFlattenedMetrics" :type-of-sna="typeOfSna" />
      <GroupStatsTypeDistribution :sna-metrics="snaFlattenedMetrics" />
      <GroupStatsTypeProgress :sna-metrics="snaFlattenedMetrics" :accent-color="accentColor" />
    </table>
  </div>
</template>

<style scoped>
/* Stats band: 40% of the content cell. */
.sna-stats {
  flex: 0 0 40%;
  min-height: 0;
  overflow: hidden;
}
</style>
