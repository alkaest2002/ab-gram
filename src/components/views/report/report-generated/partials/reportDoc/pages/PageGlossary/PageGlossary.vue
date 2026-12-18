<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { getMetrics } from "@/analysis/common/metricsRegistry.js";

import BasePage from "../BasePage.vue";

// --- Constants ----------
// Static glossary of the compact labels shown across the report, each mapped to
// its expanded name. Only entries that have a distinct short code are listed;
// labels that are already spelled out in the report are omitted. Entries are
// sorted alphabetically by code below.
const GLOSSARY = Object.freeze([
  // Get metrics with labels. Those objects are already frozen in the registry.
  ...getMetrics().filter(({ label }) => label),

  // SNA structures. Closed categories use the same codes as the member page.
  Object.freeze({ label: "CD", extendedLabel: "Diadi chiuse (rete delle scelte)" }),
  Object.freeze({ label: "CLQ", extendedLabel: "Clique (rete delle scelte)" }),
  Object.freeze({ label: "CS", extendedLabel: "Strutture chiuse (rete delle scelte)" }),
  Object.freeze({ label: "DYA", extendedLabel: "Diadi asimmetriche (rete delle scelte)" }),
  Object.freeze({ label: "DYS", extendedLabel: "Diadi simmetriche (rete delle scelte)" }),
  Object.freeze({ label: "LDN", extendedLabel: "Comunità di Leiden (rete delle scelte)" }),
  Object.freeze({ label: "LVN", extendedLabel: "Comunità di Louvain (rete delle scelte)" }),
  Object.freeze({ label: "QCS", extendedLabel: "Strutture quasi chiuse (rete delle scelte)" }),
  Object.freeze({
    label: "SCC",
    extendedLabel: "Componenti fortemente connesse (rete delle scelte)",
  }),
  Object.freeze({
    label: "SCM",
    extendedLabel: "Componenti fortemente connesse e reciproche (rete delle scelte)",
  }),
  Object.freeze({
    label: "WCC",
    extendedLabel: "Componenti debolmente connesse (rete delle scelte)",
  }),

  // Edge types.
  Object.freeze({ label: "T1", extendedLabel: "Scelte reciproche" }),
  Object.freeze({ label: "T2", extendedLabel: "Scelte non reciproche" }),
  Object.freeze({ label: "T3", extendedLabel: "Rifiuti non reciproci" }),
  Object.freeze({ label: "T4", extendedLabel: "Rifiuti reciproci" }),
  Object.freeze({ label: "T5", extendedLabel: "Scelte contraccambiate da rifiuti" }),
  Object.freeze({ label: "T6", extendedLabel: "Rifiuti contraccambiati da scelte" }),
  Object.freeze({ label: "T7", extendedLabel: "Scelte e rifiuti insieme" }),
]);

// --- Props --------------

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
// Alphabetical order, case-insensitive.
const entries = [...GLOSSARY].sort((a, b) =>
  a.label.localeCompare(b.label, "it", { sensitivity: "base" }),
);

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
      <h2 id="glossary" class="text-report-title">Glossario</h2>
    </template>

    <template #default>
      <dl>
        <div
          v-for="entry in entries"
          :key="entry.label"
          class="flex items-center gap-[2mm] py-[.3mm] border-b border-line last:border-b-0"
        >
          <dt
            class="w-[8mm] shrink-0 whitespace-nowrap font-mono text-report-body font-semibold tracking-wider text-ink"
          >
            {{ entry.label }}
          </dt>
          <dd class="min-w-0 text-report-body leading-[1.35] text-muted">
            {{ entry.extendedLabel }}
          </dd>
        </div>
      </dl>
    </template>
  </BasePage>
</template>
