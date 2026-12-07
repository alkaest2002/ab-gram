<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import MemberStatsMetrics from "./MemberStatsMetrics.vue";
import MemberStatsEdges from "./MemberStatsEdges.vue";
import MemberStatsStructures from "./MemberStatsStructures.vue";
import MemberStatsStatus from "./MemberStatsStatus.vue";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // The id of the member these stats belong to.
  memberId: { type: [String, Number], default: null },
  // Individual-level Moreno metrics (likes + dislikes combined).
  morenoMetrics: { type: Object, default: () => ({}) },
  // Individual-level SNA metrics for the choice ("likes") network.
  snaMetrics: { type: Object, default: () => ({}) },
  // `getEdgeTypes` result, exposing `memberInEdges`.
  edgeTypes: { type: Object, default: () => ({}) },
  // `getSnaStructures` result for the choice ("likes") network, exposing
  // `memberInStructures`.
  likesStructures: { type: Object, default: () => ({}) },
  // `getSnaStructures` result for the rejection ("dislikes") network, exposing
  // `memberInStructures`.
  dislikesStructures: { type: Object, default: () => ({}) },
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

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <div class="bottom-band flex flex-col gap-y-[2mm]">
    <!-- Row 1: metrics. -->
    <MemberStatsMetrics
      :member-id="props.memberId"
      :moreno-metrics="props.morenoMetrics"
      :sna-metrics="props.snaMetrics"
    />

    <!-- Row 2: edge types. -->
    <MemberStatsEdges :member-id="props.memberId" :edge-types="props.edgeTypes" />

    <!-- Row 3: structure categories. -->
    <MemberStatsStructures
      :member-id="props.memberId"
      :likes-structures="props.likesStructures"
      :dislikes-structures="props.dislikesStructures"
    />

    <!-- Row 4: sociometric status. -->
    <MemberStatsStatus
      class="mt-1"
      :member-id="props.memberId"
      :moreno-metrics="props.morenoMetrics"
    />
  </div>
</template>

<style scoped>
/* Bottom band: fills the content cell below the 62% ego plot. */
.bottom-band {
  flex: 1 1 0;
  min-height: 0;
}
</style>
