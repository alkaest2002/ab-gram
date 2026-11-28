<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";
import { metricIndexOf, readRank } from "@/analysis/common/statsHelpers";
import BasePage from "../BasePage.vue";
import { MEMBER_METRICS } from "@/utils/report/memberMetricRows.js";

// --- Props --------------
const props = defineProps({
  morenoMetrics: { type: Object, required: true },
  snaMetrics: { type: Object, required: true },
});

// --- Emits --------------

// --- Routers ------------

// --- Stores -------------

// --- State --------------

// --- Composables --------

// --- Computed -----------
const metricDistributions = computed(() =>
  MEMBER_METRICS.map(({ label, key, source }) => {
    const metrics = source === "moreno" ? props.morenoMetrics : props.snaMetrics;
    const metricIndex = metricIndexOf(metrics, key);

    // Count members per rank; missing ranks are grouped under a dash.
    const memberCountsByRank = new Map();
    (metrics.ids ?? []).forEach((_, memberIndex) => {
      const rank = readRank(metrics, memberIndex, metricIndex);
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
  }),
);

// Divide the white-to-ink spectrum by the largest rank frequency across all
// metrics, so the darkest shade marks the most-shared rank.
const rankShades = computed(() => {
  const memberCounts = metricDistributions.value.flatMap(({ ranks }) =>
    ranks.map(({ memberCount }) => memberCount),
  );
  const shadeCount = Math.max(1, ...memberCounts);
  return Array.from({ length: shadeCount }, (_, shadeIndex) => {
    const gray = Math.round(255 - (shadeIndex / (shadeCount - 1 || 1)) * 204); // white -> ink (#333)
    return {
      backgroundColor: `rgb(${gray}, ${gray}, ${gray})`,
      color: gray < 150 ? "#ffffff" : "var(--color-ink)",
    };
  });
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function rankStyle(memberCount) {
  const shadeIndex = memberCount - 1;
  return rankShades.value[shadeIndex];
}
</script>

<template>
  <BasePage>
    <template #pageTitle
      ><h2 id="rankDistribution" class="text-[16pt]">Distribuzione dei ranghi</h2></template
    >
    <template #default>
      <!-- Rank legend -->
      <div class="mb-[2mm]">
        <p class="text-[9pt] text-muted">
          Ogni cerchio è un rango; più scuro è il cerchio, più membri condividono quel rango. Il
          trattino indica un rango non disponibile.
        </p>
      </div>

      <!-- Rank distribution by metric -->
      <ol class="space-y-[2mm] mt-6">
        <li
          v-for="row in metricDistributions"
          :key="row.label"
          class="flex items-center gap-[2mm] border-b border-line pb-[2mm]"
        >
          <span class="w-[8mm] shrink-0 font-mono text-[9.5pt] font-bold">{{ row.label }}</span>
          <span class="flex flex-1 flex-wrap items-center gap-[1.3mm]">
            <span
              v-for="(rank, rankIndex) in row.ranks"
              :key="rankIndex"
              :style="rankStyle(rank.memberCount)"
              :title="rank.title"
              class="flex h-[4.5mm] w-[4.5mm] items-center justify-center rounded-full font-mono text-[6pt] font-semibold leading-none tabular-nums transition-colors"
              :class="{
                'border border-ink/40': rank.memberCount === 1,
                'border border-transparent': rank.memberCount > 1,
              }"
              >{{ rank.label }}</span
            >
            <span v-if="!row.ranks.length" class="text-[8pt] text-muted"
              >Nessun rango disponibile</span
            >
          </span>
        </li>
      </ol>
    </template>
  </BasePage>
</template>
