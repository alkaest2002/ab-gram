<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import { getMetrics } from "@/analysis/analysisRegistry.js";

import BasePage from "../BasePage.vue";

// --- Constants ----------
// The six relationship types are shown in a fixed reading order, grouped by
// the three severity tiers used in the analysis. Names come from the registry;
// the tiers, colors, and order stay on the page. Each edge is presented as the
// directed `[A, B]` pair it is stored as. Types I, IV, and V are stored once
// per pair: I and IV via the upper triangle, V oriented from the member who
// likes to the member who dislikes.
const [typeI, typeII, typeIII, typeIV, typeV, typeVI] = getMetrics([
  "typeI",
  "typeII",
  "typeIII",
  "typeIV",
  "typeV",
  "typeVI",
]);
const EDGE_TYPE_GROUPS = Object.freeze([
  Object.freeze({
    id: "healthy",
    label: "Legami sociometrici positivi",
    borderColor: "border-accent",
    labelColor: "text-accent",
    barColor: "bg-accent",
    types: Object.freeze([typeI, typeII]),
  }),
  Object.freeze({
    id: "potentiallyProblematic",
    label: "Legami sociometrici potenzialmente problematici",
    borderColor: "border-orange-800",
    labelColor: "text-orange-800",
    barColor: "bg-orange-800",
    types: Object.freeze([typeIII]),
  }),
  Object.freeze({
    id: "problematic",
    label: "Legami sociometrici problematici",
    borderColor: "border-reject",
    labelColor: "text-reject",
    barColor: "bg-reject",
    types: Object.freeze([typeIV, typeV, typeVI]),
  }),
]);

// --- Props --------------
const props = defineProps({
  // `getEdgeTypes` result listing each relationship type.
  edgeTypes: { type: Object, default: () => ({}) },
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
// `edgeTypes` maps each type ID to the list of its `[aId, bId]` pairs. A
// missing/empty prop degrades to empty lists, so every type still renders.
const edgeTypeGroups = computed(() => EDGE_TYPE_GROUPS.map(augmentEdgeTypeGroupData));

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
// Convert a category config into a category object with types and total edges.
function augmentEdgeTypeGroupData(category) {
  const types = category.types.map(addEdges);
  const total = types.reduce((sum, { edges }) => sum + edges.length, 0);
  return { ...category, types, total };
}

// Wrap a type metric with its heading and edges, for use in `augmentGroupData`.
function addEdges(edgeType) {
  return {
    id: edgeType.id,
    label: `${edgeType.label} - ${edgeType.extendedLabel}`,
    edges: props.edgeTypes?.[edgeType.id] ?? [],
  };
}

// --- Expose -------------
</script>

<template>
  <BasePage>
    <template #pageTitle>
      <h2 id="edgeTypes" class="text-report-title">Tipi di legami</h2>
    </template>

    <template #default>
      <div class="flex h-full flex-col gap-[2.5mm] overflow-hidden">
        <section v-for="group in edgeTypeGroups" :key="group.id" class="shrink-0 pl-[1mm]">
          <header class="flex items-baseline justify-between border-b border-line">
            <h3
              class="inline-flex items-center gap-[1.5mm] font-mono text-report-body font-semibold tracking-widest uppercase"
              :class="group.labelColor"
            >
              <span
                class="inline-block h-[2.5mm] w-[2.5mm] rounded-full"
                :class="group.barColor"
              ></span>
              {{ group.label }}
            </h3>
            <span class="font-mono text-report-body font-semibold text-ink">
              {{ group.total }}
            </span>
          </header>

          <div class="pt-[1.5mm]">
            <div v-for="edgeType in group.types" :key="edgeType.id" class="first:pt-0 mb-[1.5mm]">
              <div v-if="edgeType.edges.length">
                <div class="flex items-baseline justify-between">
                  <p class="font-mono text-report-caption font-medium text-muted">
                    {{ edgeType.label }}: {{ edgeType.edges.length }}
                  </p>
                </div>

                <div class="mt-[1.5mm] flex flex-wrap gap-[1.5mm] pb-3">
                  <span
                    v-for="(edge, idx) in edgeType.edges"
                    :key="idx"
                    class="inline-flex items-center rounded-lg border-line bg-line px-[2.5mm] font-mono text-report-body font-semibold text-muted"
                  >
                    {{ `${edge[0]} → ${edge[1]}` }}
                  </span>
                </div>
              </div>
              <div v-else>
                <p class="font-mono text-report-caption font-medium text-muted">
                  {{ edgeType.label }}: 0
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </template>
  </BasePage>
</template>
