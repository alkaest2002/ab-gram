<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import { formatValue } from "@/analysis/common/statsHelpers";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // One member summary card: name, status, and centrality dots.
  card: { type: Object, required: true },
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
// One label for the whole dot row, so a screen reader announces the metric
// group once instead of one image per dot.
const metricsLabel = computed(() => {
  const metrics = props.card.metrics ?? [];
  if (metrics.length === 0) return "Indicatori di centralità";

  const details = metrics
    .map((metric) => {
      const state = metric.isFirst
        ? "primo"
        : metric.active
          ? "nei primi tre"
          : "non nei primi tre";
      return `${metric.label}: ${state}`;
    })
    .join(", ");

  return `Indicatori di centralità. ${details}`;
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <div
    class="grid grid-cols-[minmax(0,1fr)_17mm_36mm_max-content] items-center gap-[3mm] min-h-[6.6mm] border-b border-line"
  >
    <div class="flex flex-1 items-center gap-[1.5mm] min-w-0">
      <span
        class="inline-flex h-[4.6mm] min-w-[6mm] shrink-0 items-center justify-center px-[1mm] border border-ink rounded font-mono text-report-caption font-semibold leading-none text-ink"
        >{{ card.memberId }}</span
      >
      <span class="min-w-0 truncate text-report-body text-ink">{{ card.memberName }}</span>
    </div>

    <span
      class="flex items-center justify-center rounded border border-line bg-canvas px-[1.25mm] py-[0.6mm]"
    >
      <span class="font-mono text-report-caption leading-none"
        >{{ formatValue(card.bonus) }}/{{ formatValue(card.malus) }}</span
      >
    </span>

    <span class="leading-[1.15] font-medium text-report-body" :class="card.statusClass">
      {{ card.statusLabel }}
    </span>

    <div
      class="grid grid-flow-col auto-cols-[6mm] place-items-center"
      role="img"
      :aria-label="metricsLabel"
    >
      <span
        v-for="metric in card.metrics"
        :key="metric.label"
        class="inline-flex items-center"
        aria-hidden="true"
      >
        <span
          class="h-[2.2mm] w-[2.2mm] shrink-0 rounded-full"
          :class="[
            metric.active ? 'bg-accent' : 'bg-line',
            { 'outline outline-accent outline-offset-1': metric.isFirst },
          ]"
        ></span>
      </span>
    </div>
  </div>
</template>
