<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import BasePage from "../BasePage.vue";
import MemberEgoPlot from "./MemberEgoPlot.vue";
import MemberStats from "./MemberStats.vue";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // The member this page reports on (`{ id, name, ... }`).
  member: { type: Object, default: null },
  // The Moreno ego plot for this member (`{ memberId, svg }`).
  egoPlot: { type: Object, default: null },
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
  <BasePage>
    <template #pageTitle>
      <h2 :id="`member${props.member.id}`" class="text-report-title truncate">
        <span class="text-muted">Membro {{ props.member.id }} |</span>
        {{ props.member.name }}
      </h2>
    </template>

    <template #default>
      <div v-if="egoPlot?.svg" class="member-layout">
        <!-- TOP: the ego graph. -->
        <MemberEgoPlot :svg="egoPlot.svg" />

        <!-- BOTTOM: the member's metrics, shares and status. -->
        <MemberStats
          :member-id="props.member.id"
          :moreno-metrics="morenoMetrics"
          :sna-metrics="snaMetrics"
          :edge-types="edgeTypes"
          :likes-structures="likesStructures"
          :dislikes-structures="dislikesStructures"
        />
      </div>

      <p v-else class="font-mono text-report-body text-muted italic">
        nessun grafico ego disponibile
      </p>
    </template>
  </BasePage>
</template>

<style scoped>
.member-layout {
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
</style>
