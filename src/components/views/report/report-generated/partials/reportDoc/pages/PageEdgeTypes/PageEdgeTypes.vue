<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import BasePage from "../BasePage.vue";

// --- Constants ----------
// The seven relationship types are shown in a fixed reading order, grouped by
// the three severity tiers used in the analysis. Each edge is presented as the
// directed `[A, B]` pair it is stored as. Mutual types are stored once, via the
// upper triangle, so typeI and typeIV list one direction per pair.
const EDGE_TYPES_CONFIG = Object.freeze([
  Object.freeze({
    id: "healthy",
    label: "Legami sociometrici positivi",
    borderColor: "border-accent",
    labelColor: "text-accent",
    barColor: "bg-accent",
    types: Object.freeze([
      Object.freeze({ id: "typeI", label: "T1 Scelte reciproche" }),
      Object.freeze({ id: "typeII", label: "T2 Scelte non reciproche" }),
    ]),
  }),
  Object.freeze({
    id: "potentiallyProblematic",
    label: "Legami sociometrici potenzialmente problematici",
    borderColor: "border-orange-800",
    labelColor: "text-orange-800",
    barColor: "bg-orange-800",
    types: Object.freeze([Object.freeze({ id: "typeIII", label: "T3 Rifiuti non reciproci" })]),
  }),
  Object.freeze({
    id: "problematic",
    label: "Legami sociometrici problematici",
    borderColor: "border-reject",
    labelColor: "text-reject",
    barColor: "bg-reject",
    types: Object.freeze([
      Object.freeze({ id: "typeIV", label: "T4 Rifiuti reciproci" }),
      Object.freeze({ id: "typeV", label: "T5 Scelte contraccambiate da rifiuti" }),
      Object.freeze({ id: "typeVI", label: "T6 Rifiuti contraccambiati da scelte" }),
      Object.freeze({ id: "typeVII", label: "T7 Scelte e rifiuti insieme" }),
    ]),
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
const categories = computed(() => {
  const withEdges = (type) => ({
    ...type,
    edges: toDisplayEdges(props.edgeTypes?.[type.id] ?? []),
  });

  const toCategory = (category) => {
    const types = category.types.map(withEdges);
    const total = types.reduce((sum, { edges }) => sum + edges.length, 0);

    return { ...category, types, total };
  };

  return EDGE_TYPES_CONFIG.map(toCategory);
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
// Convert raw `[aId, bId]` pairs into display chips.
function toDisplayEdges(edges) {
  return edges.map(([a, b]) => ({ id: `${a}→${b}`, text: `${a} → ${b}` }));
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
        <section v-for="category in categories" :key="category.id" class="shrink-0 pl-[1mm]">
          <header class="flex items-baseline justify-between border-b border-line">
            <h3
              class="inline-flex items-center gap-[1.5mm] font-mono text-report-body font-semibold tracking-widest uppercase"
              :class="category.labelColor"
            >
              <span
                class="inline-block h-[2.5mm] w-[2.5mm] rounded-full"
                :class="category.barColor"
              ></span>
              {{ category.label }}
            </h3>
            <span class="font-mono text-report-body font-semibold text-ink">
              {{ category.total }}
            </span>
          </header>

          <div class="pt-[1.5mm]">
            <div v-for="type in category.types" :key="type.id" class="first:pt-0 mb-[1.5mm]">
              <div v-if="type.edges.length">
                <div class="flex items-baseline justify-between">
                  <p class="font-mono text-report-caption font-medium text-muted">
                    {{ type.label }}: {{ type.edges.length }}
                  </p>
                </div>

                <div class="mt-[1.5mm] flex flex-wrap gap-[1.5mm] pb-3">
                  <span
                    v-for="edge in type.edges"
                    :key="edge.id"
                    class="inline-flex items-center rounded-lg border-line bg-line px-[2.5mm] font-mono text-report-body font-semibold text-muted"
                  >
                    {{ edge.text }}
                  </span>
                </div>
              </div>
              <div v-else>
                <p class="font-mono text-report-caption font-medium text-muted">
                  {{ type.label }}: 0
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </template>
  </BasePage>
</template>
