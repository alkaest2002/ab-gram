<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import BasePage from "../BasePage.vue";

// --- Constants ----------
// Single source of truth for the page: per-type titles and the fixed reading
// order of structure categories. The two preference types share the same
// structure taxonomy, so only the page title changes.
const SNA_STRUCTURE_CONFIG = Object.freeze({
  titles: Object.freeze({
    likes: "Strutture interne alla rete delle scelte",
    dislikes: "Strutture della rete dei rifiuti",
  }),
  categories: Object.freeze([
    Object.freeze({ key: "cliques", label: "CLQ - Clique" }),
    Object.freeze({ key: "weakComponents", label: "WCC - Componenti debolmente connesse" }),
    Object.freeze({ key: "strongComponents", label: "SCC - Componenti fortemente connesse" }),
    Object.freeze({
      key: "strongComponentsWithReciprocalEdges",
      label: "SCM - Componenti fortemente connesse con legami reciproci",
    }),
    Object.freeze({
      key: "louvainCommunities",
      label: "LVN - Comunità di Louvain",
    }),
    Object.freeze({
      key: "leidenCommunities",
      label: "LDN - Comunità di Leiden",
    }),
    Object.freeze({
      key: "quasiClosedStructures",
      label: "QCS - Strutture quasi chiuse",
    }),
    Object.freeze({
      key: "closedStructures",
      label: "CS - Strutture chiuse",
    }),
    Object.freeze({
      key: "closedDyads",
      label: "CD - Diadi chiuse",
    }),
  ]),
});

// --- Props --------------
const props = defineProps({
  // Preference network these structures belong to (`"likes"` or `"dislikes"`).
  typeOfSna: {
    type: String,
    required: true,
    validator: (value) => ["likes", "dislikes"].includes(value),
  },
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
const pageTitle = SNA_STRUCTURE_CONFIG.titles[props.typeOfSna] ?? SNA_STRUCTURE_CONFIG.titles.likes;

const formatQ = (value) => {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `Q = ${Number(value).toFixed(3)}`;
};

// The two community-detection categories report their modularity next to the
// label; every other category only shows the category name.
const isCommunityCategory = (key) => key === "louvainCommunities" || key === "leidenCommunities";

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
const categories = computed(() => {
  return SNA_STRUCTURE_CONFIG.categories.map(({ key, label }) => {
    const result = props.structures?.[key];
    return {
      key,
      title: isCommunityCategory(key) ? `${label} (${formatQ(result?.modularity)})` : label,
      entries: (result?.structures ?? []).map((group) => group.join(" · ")),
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
      <h2 id="snaStructures" class="text-report-title">{{ pageTitle }}</h2>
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
