<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import { memberSetKey } from "@/analysis/sna/structures/base.js";
import BasePage from "../BasePage.vue";

// --- Props --------------
const props = defineProps({
  typeOfSna: {
    type: String,
    required: true,
    validator: (value) => ["likes", "dislikes"].includes(value),
  },
  structures: { type: Object, default: () => ({}) },
});

// --- Emits --------------

// --- Routers ------------

// --- Stores -------------

// --- State --------------
// Single source of truth for the page: per-type titles and the fixed reading
// order of structure categories. The two preference types share the same
// structure taxonomy, so only the page title changes.
const SNA_STRUCTURE_CONFIG = {
  titles: {
    likes: "Strutture interne alla rete delle scelte",
    dislikes: "Strutture della rete dei rifiuti",
  },
  categories: [
    { key: "cliques", label: "Clique" },
    { key: "weakComponents", label: "Componenti debolmente connesse" },
    { key: "strongComponents", label: "Componenti fortemente connesse" },
    {
      key: "strongComponentsWithReciprocalEdges",
      label: "Componenti fortemente connesse con legami reciproci",
    },
    {
      key: "louvainCommunities",
      label: "Comunità di Louvain",
    },
    {
      key: "leidenCommunities",
      label: "Comunità di Leiden",
    },
  ],
};

const pageTitle = SNA_STRUCTURE_CONFIG.titles[props.typeOfSna] ?? SNA_STRUCTURE_CONFIG.titles.likes;

const formatQ = (value) => {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `Q = ${Number(value).toFixed(3)}`;
};

// The two community-detection categories report their modularity next to the
// label; every other category only shows the category name.
const isCommunityCategory = (key) => key === "louvainCommunities" || key === "leidenCommunities";

const uniqueGroupEntries = (results) => {
  const entries = [];
  const seen = new Set();
  for (const { structures } of Object.values(results ?? {})) {
    for (const group of structures) {
      const key = memberSetKey(group);
      if (seen.has(key)) continue;
      seen.add(key);
      entries.push(group.join(" · "));
    }
  }
  return entries;
};

// --- Composables --------

// --- Computed -----------
const categories = computed(() => {
  const regular = SNA_STRUCTURE_CONFIG.categories.map(({ key, label }) => {
    const result = props.structures?.[key];
    return {
      key,
      title: isCommunityCategory(key) ? `${label} (${formatQ(result?.modularity)})` : label,
      entries: (result?.structures ?? []).map((group) => group.join(" · ")),
    };
  });
  return [
    ...regular,
    {
      key: "quasiClosedStructures",
      title: "Strutture quasi chiuse",
      entries: uniqueGroupEntries(props.structures?.quasiClosedStructures),
    },
    {
      key: "closedStructures",
      title: "Strutture chiuse",
      entries: uniqueGroupEntries(props.structures?.closedStructures),
    },
    {
      key: "closedDyads",
      title: "Diadi chiuse",
      entries: (props.structures?.closedDyads?.structures ?? []).map((pair) => pair.join(" · ")),
    },
  ];
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
</script>

<template>
  <BasePage>
    <template #pageTitle>
      <h2 id="snaStructures" class="text-[16pt]">{{ pageTitle }}</h2>
    </template>

    <template #default>
      <div class="flex h-full flex-col gap-[6mm] overflow-hidden">
        <section v-for="category in categories" :key="category.key" class="shrink-0">
          <header class="flex items-baseline justify-between border-b border-line">
            <h3 class="font-mono text-[9pt] font-medium tracking-[0.08em] text-muted uppercase">
              {{ category.title }}
            </h3>
            <span class="font-mono text-[9pt] font-semibold text-ink">
              {{ category.entries.length }}
            </span>
          </header>

          <div v-if="category.entries.length" class="pt-[2mm]">
            <div class="flex flex-wrap gap-[1.5mm]">
              <span
                v-for="(entry, index) in category.entries"
                :key="`${category.key}-${index}`"
                class="inline-flex items-center rounded-lg border-gray-200 bg-gray-200 px-[2.5mm] font-mono text-[9pt] font-semibold text-muted"
              >
                {{ entry }}
              </span>
            </div>
          </div>

          <p v-else class="pt-[2mm] font-mono text-[9pt] text-muted italic">
            nessuna struttura di questo tipo
          </p>
        </section>
      </div>
    </template>
  </BasePage>
</template>
