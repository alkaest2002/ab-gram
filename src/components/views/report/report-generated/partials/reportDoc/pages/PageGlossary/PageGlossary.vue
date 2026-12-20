<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { getMetrics } from "@/analysis/analysisRegistry.js";

import BasePage from "../BasePage.vue";

// --- Constants ----------
// Compact labels shown across the report, each mapped to its expanded name.
// Only entries that have a distinct short code are listed; labels that are
// already spelled out in the report are omitted. Structure codes are computed
// for both networks, so the likes reading is appended here rather than stored
// on the definition.
const GLOSSARY = getMetrics()
  .filter(({ label }) => label)
  .map(({ label, extendedLabel, source }) => ({
    label,
    extendedLabel: source === "structures" ? `${extendedLabel} (rete delle scelte)` : extendedLabel,
  }));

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
