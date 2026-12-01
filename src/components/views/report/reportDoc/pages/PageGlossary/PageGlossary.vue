<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------

import BasePage from "../BasePage.vue";

// --- Props --------------

// --- Emits --------------

// --- Routers ------------

// --- Stores -------------

// --- State --------------
// Static glossary of the compact labels shown across the report, each mapped to
// its expanded name. Only entries that have a distinct short code are listed;
// labels that are already spelled out in the report are omitted. Entries are
// sorted alphabetically by code below.
const GLOSSARY = [
  // Moreno individual indices.
  { label: "AI", extended: "Indice di affiliazione: BL + OR" },
  { label: "BL", extended: "Bilancio: RP - RR" },
  { label: "BNS", extended: "Bonus (scelte ricevute)" },
  { label: "EI", extended: "Espressività: GP + GR" },
  { label: "GP", extended: "Scelte espresse" },
  { label: "GR", extended: "Rifiuti espressi" },
  { label: "II", extended: "Indice di influenza: RP + MP" },
  { label: "IM", extended: "Impatto: RP + RR" },
  { label: "MLS", extended: "Malus (rifiuti ricevuti)" },
  { label: "MP", extended: "Scelte reciproche" },
  { label: "MR", extended: "Rifiuti reciproci" },
  { label: "OR", extended: "Orientamento: GP - GR" },
  { label: "RP", extended: "Scelte ricevute" },
  { label: "RR", extended: "Rifiuti ricevuti" },

  // Individual SNA metrics.
  { label: "BC", extended: "Centralità di ponte" },
  { label: "BD", extended: "Centralità di vicinanza in uscita (rete delle scelte)" },
  { label: "BT", extended: "Centralità di intermediazione (rete delle scelte)" },
  { label: "CL", extended: "Centralità di vicinanza in entrata (rete delle scelte)" },
  { label: "CN", extended: "Numero di coreness (rete delle scelte)" },
  { label: "DG", extended: "Centralità di grado (rete delle scelte)" },
  { label: "HA", extended: "HITS autorità (rete delle scelte)" },
  { label: "HU", extended: "HITS hub (rete delle scelte)" },
  { label: "LC", extended: "Coefficiente di clustering locale (rete delle scelte)" },
  { label: "PC", extended: "Distanza minima da un nodo centrale lungo la direzione delle scelte" },
  { label: "PK", extended: "Centralità di PageRank (rete delle scelte)" },

  // SNA structures.
  { label: "CLQ", extended: "Clique (rete delle scelte)" },
  { label: "DYA", extended: "Diadi asimmetriche (rete delle scelte)" },
  { label: "DYS", extended: "Diadi simmetriche (rete delle scelte)" },
  { label: "LDN", extended: "Comunità di Leiden (rete delle scelte)" },
  { label: "LVN", extended: "Comunità di Louvain (rete delle scelte)" },
  { label: "SCC", extended: "Componenti fortemente connesse (rete delle scelte)" },
  { label: "SCM", extended: "Componenti fortemente connesse e reciproche (rete delle scelte)" },
  { label: "WCC", extended: "Componenti debolmente connesse (rete delle scelte)" },

  // Edge types.
  { label: "T1", extended: "Scelte reciproche" },
  { label: "T2", extended: "Scelte non reciproche" },
  { label: "T3", extended: "Rifiuti non reciproci" },
  { label: "T4", extended: "Rifiuti reciproci" },
  { label: "T5", extended: "Scelte contraccambiate da rifiuti" },
  { label: "T6", extended: "Rifiuti contraccambiati da scelte" },
  { label: "T7", extended: "Scelte e rifiuti insieme" },
];

// Alphabetical order, case-insensitive.
const entries = [...GLOSSARY].sort((a, b) =>
  a.label.localeCompare(b.label, "it", { sensitivity: "base" }),
);

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
</script>

<template>
  <BasePage>
    <template #pageTitle>
      <h2 id="glossary" class="text-[16pt]">Glossario</h2>
    </template>

    <template #default>
      <dl>
        <div
          v-for="entry in entries"
          :key="entry.label"
          class="flex items-center gap-[2mm] py-[.5mm] border-b border-line last:border-b-0"
        >
          <dt
            class="w-[8mm] shrink-0 whitespace-nowrap font-mono text-[9pt] font-semibold tracking-[0.06em] text-ink"
          >
            {{ entry.label }}
          </dt>
          <dd class="min-w-0 text-[9pt] leading-[1.35] text-muted">
            {{ entry.extended }}
          </dd>
        </div>
      </dl>
    </template>
  </BasePage>
</template>
