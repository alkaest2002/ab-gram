<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import { getMetrics } from "@/analysis/analysisRegistry.js";
import { formatValue } from "@/analysis/common/statsHelpers.js";

import BasePage from "../BasePage.vue";

// --- Constants ----------
// Page titles stay here: likes and dislikes share the taxonomy and differ only
// in the heading. Category names come from the registry, in this page's order.
// Asymmetric and symmetric dyads are omitted; closed dyads are listed last.
const STRUCTURES = getMetrics([
  "cliques",
  "weakComponents",
  "strongComponents",
  "strongComponentsWithReciprocalEdges",
  "louvainCommunities",
  "leidenCommunities",
  "quasiClosedStructures",
  "closedStructures",
  "closedDyads",
]);

// --- Props --------------
const props = defineProps({
  // `getSnaStructures` result for this preference network.
  structures: { type: Object, default: () => ({}) },
});

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// The two community-detection categories report their modularity next to the
// label; every other category only shows the category name.
const isCommunityCategory = (key) => key === "louvainCommunities" || key === "leidenCommunities";

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
const categories = computed(() => {
  return STRUCTURES.map((structure) => {
    const result = props.structures?.[structure.id];
    const label = `${structure.label} - ${structure.extendedLabel}`;
    return {
      key: structure.id,
      title: isCommunityCategory(structure.id)
        ? `${label} (${formatValue(result?.modularity)})`
        : label,
      entries: (result?.structures ?? []).map((structure) => structure.join(" · ")),
    };
  });
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <BasePage>
    <template #pageTitle>
      <h2 id="snaStructures" class="text-report-title">
        <slot> Strutture interne alla rete delle scelte </slot>
      </h2>
    </template>

    <template #default>
      <div class="flex h-full flex-col gap-[6mm] overflow-hidden">
        <section v-for="category in categories" :key="category.key" class="shrink-0">
          <header class="flex items-baseline justify-between border-b border-line">
            <h3 class="font-mono text-report-body font-medium tracking-widest text-muted uppercase">
              {{ category.title }}
            </h3>
            <span class="font-mono text-report-body font-semibold text-ink">
              {{ category.entries.length }}
            </span>
          </header>

          <div v-if="category.entries.length" class="pt-[2mm]">
            <div class="flex flex-wrap gap-[1.5mm]">
              <span
                v-for="(entry, index) in category.entries"
                :key="`${category.key}-${index}`"
                class="inline-flex items-center rounded-lg border-line bg-line px-[2.5mm] font-mono text-report-body font-semibold text-muted"
              >
                {{ entry }}
              </span>
            </div>
          </div>

          <p v-else class="pt-[2mm] font-mono text-report-body text-muted italic">
            nessuna struttura di questo tipo
          </p>
        </section>
      </div>
    </template>
  </BasePage>
</template>
