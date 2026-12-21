<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import { getMetrics } from "@/analysis/analysisRegistry.js";
import { readMetricIndex, readMemberIndex, readRankScore } from "@/analysis/common/statsHelpers";
import { palette } from "@/utils/palette.js";
import { MEMBER_METRICS_IN_REPORT } from "@/utils/report/memberReportMetricIds.js";

import BasePage from "../BasePage.vue";

import DotRank from "./DotRank.vue";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // Individual-level Moreno metrics used to build the rank rows.
  morenoMetrics: { type: Object, required: true },
  // Individual-level SNA metrics used to build the rank rows.
  snaMetrics: { type: Object, required: true },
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
const rankDistributions = computed(() => {
  const metrics = getMetrics(MEMBER_METRICS_IN_REPORT).map(buildMetricRow);
  return { metrics, rankShades: buildRankShades(metrics) };
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function buildMetricRow({ id: metricId, label, source }) {
  const metrics = source === "moreno" ? props.morenoMetrics : props.snaMetrics;
  const metricIndex = readMetricIndex(metrics, metricId);
  const memberCountsByRank = new Map();

  // Loop through members
  (metrics.ids ?? []).forEach((memberId) => {
    const memberIndex = readMemberIndex(metrics, memberId);
    const rank = readRankScore(metrics, memberIndex, metricIndex);
    const rankLabel = Number.isFinite(rank) ? String(rank) : "-";
    memberCountsByRank.set(rankLabel, (memberCountsByRank.get(rankLabel) ?? 0) + 1);
  });

  const ranks = [...memberCountsByRank.entries()]
    .map(([rankLabel, memberCount]) => {
      const memberNoun = memberCount === 1 ? "membro" : "membri";
      const rankDescription = rankLabel === "-" ? "senza rango" : `al rango ${rankLabel}`;
      return {
        label: rankLabel,
        memberCount,
        sortOrder: rankLabel === "-" ? Infinity : Number(rankLabel),
        title: `${memberCount} ${memberNoun} ${rankDescription}`,
      };
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return { label, ranks };
}

function buildRankShades(metrics) {
  // Use the largest rank frequency so shades are comparable across metrics.
  // A single cell stays white; denser ranks step toward ink.
  const memberCounts = metrics.flatMap(({ ranks }) => ranks.map(({ memberCount }) => memberCount));
  const shadeCount = Math.max(1, ...memberCounts);
  const canvas = Number.parseInt(palette.canvas.slice(1, 3), 16);
  const ink = Number.parseInt(palette.ink.slice(1, 3), 16);
  return Array.from({ length: shadeCount }, (_, shadeIndex) => {
    const mix = shadeCount === 1 ? 0 : shadeIndex / (shadeCount - 1);
    const channel = Math.round(canvas + (ink - canvas) * mix);
    return {
      backgroundColor: `rgb(${channel}, ${channel}, ${channel})`,
      color: channel < 150 ? palette.canvas : palette.ink,
    };
  });
}

// --- Expose -------------
</script>

<template>
  <BasePage>
    <template #pageTitle
      ><h2 id="rankDistribution" class="text-report-title">Distribuzione dei ranghi</h2></template
    >
    <template #default>
      <!-- Rank distribution by metric -->
      <ol class="space-y-[2mm] mt-3">
        <li
          v-for="metric in rankDistributions.metrics"
          :key="metric.label"
          class="flex items-center gap-[2mm] border-b border-line pb-[2mm]"
        >
          <span class="w-[8mm] shrink-0 font-mono text-report-body font-bold">{{
            metric.label
          }}</span>
          <span class="flex flex-1 flex-wrap items-center gap-[.4mm]">
            <DotRank
              v-for="(rank, index) in metric.ranks"
              :key="index"
              :rank="rank"
              :rank-shades="rankDistributions.rankShades"
            />
            <span v-if="!metric.ranks.length" class="text-report-caption text-muted"
              >Nessun rango disponibile</span
            >
          </span>
        </li>
      </ol>
    </template>
  </BasePage>
</template>
