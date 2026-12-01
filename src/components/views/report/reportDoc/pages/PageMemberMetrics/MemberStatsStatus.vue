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
  formatValue,
} from "@/analysis/common/statsHelpers";
import { STATUS_UI } from "@/utils/report/sociometricStatusUI";

// --- Props --------------
const props = defineProps({
  // The id of the member these stats belong to, used to look up their row in
  // the Moreno metric object's `ids` array.
  memberId: { type: [String, Number], default: null },
  // Individual-level Moreno metrics (likes + dislikes combined).
  morenoMetrics: { type: Object, default: () => ({}) },
});

// --- Emits --------------

// --- Routers ------------

// --- Stores -------------

// --- State --------------

const [statusMetric, bonusMetric, malusMetric] = getMetrics(["ss", "bns", "mls"]);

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

const receivedLikesScore = computed(() => {
  const metrics = props.morenoMetrics;
  const memberIndex = readMemberIndex(metrics, props.memberId);
  const metricIndex = readMetricIndex(metrics, bonusMetric.id);
  return Number(readRawScore(metrics, memberIndex, metricIndex));
});

const receivedDislikesScore = computed(() => {
  const metrics = props.morenoMetrics;
  const memberIndex = readMemberIndex(metrics, props.memberId);
  const metricIndex = readMetricIndex(metrics, malusMetric.id);
  return Number(readRawScore(metrics, memberIndex, metricIndex));
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
</script>

<template>
  <section v-if="sociometricStatus" class="min-w-0">
    <header class="mb-[2mm] border-b border-line pb-[0.5mm]">
      <h3 class="font-mono text-[9pt] font-bold uppercase tracking-[0.08em]">
        {{ statusMetric.extendedLabel }}
      </h3>
    </header>

    <div class="flex items-center justify-between gap-[2.5mm]">
      <div class="min-w-0">
        <p class="font-display leading-none">
          <span class="font-medium text-[10pt]" :class="sociometricStatus.tone.text">{{
            sociometricStatus.labelSoft
          }}</span>
          <span class="text-[9pt] text-muted mx-2">&rarr;</span>
          <span class="text-[9pt] text-muted">{{ sociometricStatus.description }}</span>
        </p>
      </div>
      <div class="flex shrink-0 items-center gap-[1mm]">
        <span
          class="flex items-center gap-[1mm] rounded border border-line bg-canvas px-[1.25mm] py-[0.6mm]"
        >
          <span class="font-mono text-[9pt] font-medium text-muted">{{ bonusMetric.label }}</span>
          <span class="font-mono text-[9pt] font-semibold leading-none">{{
            formatValue(receivedLikesScore)
          }}</span>
        </span>
        <span
          class="flex items-center gap-[1mm] rounded border border-line bg-canvas px-[1.25mm] py-[0.6mm]"
        >
          <span class="font-mono text-[9pt] font-medium text-muted">{{ malusMetric.label }}</span>
          <span class="font-mono text-[9pt] font-semibold leading-none">{{
            formatValue(receivedDislikesScore)
          }}</span>
        </span>
      </div>
    </div>
  </section>
</template>
