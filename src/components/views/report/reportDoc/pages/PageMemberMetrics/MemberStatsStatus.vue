<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { getMetrics } from "@/analysis/common/metricsRegistry.js";
import { computed } from "vue";

import {
  readMemberIndex,
  readMetricIndex,
  readRawScore,
  rawScoreById,
  formatValue,
} from "@/analysis/common/statsHelpers";
import { STATUS_UI } from "@/utils/report/sociometricStatusUI";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // The id of the member these stats belong to, used to look up their row in
  // the Moreno metric object's `ids` array.
  memberId: { type: [String, Number], default: null },
  // Individual-level Moreno metrics (likes + dislikes combined).
  morenoMetrics: { type: Object, default: () => ({}) },
});

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
const [statusMetric, bonusMetric, malusMetric] = getMetrics(["ss", "bns", "mls"]);

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
const sociometricStatus = computed(() => {
  const metrics = props.morenoMetrics;
  const memberIndex = readMemberIndex(metrics, props.memberId);
  const metricIndex = readMetricIndex(metrics, statusMetric.id);
  if (memberIndex < 0 || metricIndex < 0) return null;

  const code = Number(readRawScore(metrics, memberIndex, metricIndex));
  const config = STATUS_UI[code];
  if (!config) return null;

  return {
    code,
    ...config,
    tone: { bar: config.bar, text: config.text },
  };
});

const receivedLikesScore = computed(() =>
  Number(rawScoreById(props.morenoMetrics, props.memberId, bonusMetric.id)),
);

const receivedDislikesScore = computed(() =>
  Number(rawScoreById(props.morenoMetrics, props.memberId, malusMetric.id)),
);

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <section v-if="sociometricStatus" class="min-w-0">
    <header class="mb-[2mm] border-b border-line pb-[0.5mm]">
      <h3 class="font-mono text-report-body font-bold uppercase tracking-widest">
        {{ statusMetric.extendedLabel }}
      </h3>
    </header>

    <div class="flex items-center justify-between gap-[2.5mm]">
      <div class="min-w-0">
        <p class="font-display leading-none">
          <span class="font-medium text-report-label" :class="sociometricStatus.tone.text">{{
            sociometricStatus.labelSoft
          }}</span>
          <span class="text-report-body text-muted mx-2">&rarr;</span>
          <span class="text-report-body text-muted">{{ sociometricStatus.description }}</span>
        </p>
      </div>
      <div class="flex shrink-0 items-center gap-[1mm]">
        <span
          class="flex items-center gap-[1mm] rounded border border-line bg-canvas px-[1.25mm] py-[0.6mm]"
        >
          <span class="font-mono text-report-body font-medium text-muted">{{
            bonusMetric.label
          }}</span>
          <span class="font-mono text-report-body font-semibold leading-none">{{
            formatValue(receivedLikesScore)
          }}</span>
        </span>
        <span
          class="flex items-center gap-[1mm] rounded border border-line bg-canvas px-[1.25mm] py-[0.6mm]"
        >
          <span class="font-mono text-report-body font-medium text-muted">{{
            malusMetric.label
          }}</span>
          <span class="font-mono text-report-body font-semibold leading-none">{{
            formatValue(receivedDislikesScore)
          }}</span>
        </span>
      </div>
    </div>
  </section>
</template>
