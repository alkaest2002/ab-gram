<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { getMetrics } from "@/analysis/common/metricsRegistry.js";
import { MEMBER_REPORT_METRIC_IDS } from "@/utils/report/memberReportMetricIds.js";
import {
  readMemberIndex,
  readMetricIndex,
  readRawScore,
  readRankScore,
  readMaxRankScore,
  formatValue,
} from "@/analysis/common/statsHelpers";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // The id of the member these stats belong to, used to look up their row in
  // each metric object's `ids` array.
  memberId: { type: [String, Number], default: null },
  // Individual-level Moreno metrics (likes + dislikes combined).
  morenoMetrics: { type: Object, default: () => ({}) },
  // Individual-level SNA metrics for the choice ("likes") network.
  snaMetrics: { type: Object, default: () => ({}) },
});

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
// Metric chips grouped by row (Moreno indices then SNA centralities). Each row
// holds six chips so the page lays out exactly six metrics per line.
const metricChips = chunk(getMetrics(MEMBER_REPORT_METRIC_IDS), 6).map((row) => row.map(buildChip));

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function chunk(items, size) {
  const chunks = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

function buildChip({ id, label, source }) {
  const metrics = source === "moreno" ? props.morenoMetrics : props.snaMetrics;
  const memberIndex = readMemberIndex(metrics, props.memberId);
  const metricIndex = readMetricIndex(metrics, id);

  return {
    label,
    raw: readRawScore(metrics, memberIndex, metricIndex),
    rank: readRankScore(metrics, memberIndex, metricIndex),
    maxRank: readMaxRankScore(metrics, metricIndex),
  };
}

// --- Expose -------------
</script>

<template>
  <section class="min-w-0">
    <header class="mb-[2mm] border-b border-line pb-[0.5mm]">
      <h3 class="font-mono text-report-label font-bold uppercase tracking-widest">Metriche</h3>
    </header>

    <div class="flex flex-col gap-[1mm]">
      <div
        v-for="(row, rowIndex) in metricChips"
        :key="rowIndex"
        class="grid grid-cols-6 gap-[1mm]"
      >
        <span
          v-for="chip in row"
          :key="chip.label"
          class="flex items-center justify-between gap-[1mm] rounded border border-line bg-canvas px-[1.25mm] py-[0.6mm]"
        >
          <span class="flex min-w-0 items-center gap-[1mm]">
            <span class="font-mono text-report-body font-medium text-muted">{{ chip.label }}</span>
            <span class="font-mono text-report-caption font-semibold">{{
              formatValue(chip.raw)
            }}</span>
          </span>
          <span class="w-10 flex bg-line px-[2mm] py-[.8mm] rounded">
            <span class="flex grow justify-end items-center gap-1">
              <span class="font-mono text-report-body font-bold leading-none">{{
                formatValue(chip.rank)
              }}</span>
              <span class="font-mono text-report-caption leading-none text-muted">{{
                formatValue(chip.maxRank)
              }}</span>
            </span>
          </span>
        </span>
      </div>
    </div>
  </section>
</template>
