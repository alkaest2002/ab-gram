<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { getMetrics } from "@/analysis/common/metricsRegistry.js";
import { computed, ref } from "vue";

import {
  readMemberIndex,
  readMetricIndex,
  readRawScore,
  readRankScore,
} from "@/analysis/common/statsHelpers";

import SummaryRow from "./SummaryRow.vue";
import BasePage from "../BasePage.vue";

import { STATUS_UI } from "@/utils/report/sociometricStatusUI";

// --- Props --------------
const props = defineProps({
  membersData: { type: Object, required: true },
  // Individual-level Moreno metrics (likes + dislikes combined), used only to
  // read the sociometric status code.
  morenoMetrics: { type: Object, default: () => ({}) },
  // Individual-level SNA metrics for the choice ("likes") network, used to
  // read the centrality ranks shown as dots.
  snaMetrics: { type: Object, default: () => ({}) },
});

// --- Emits --------------

// --- Routers ------------

// --- Stores -------------

// --- State --------------

// The centrality indicators, in the fixed reading order used by the row.
// They map the compact label to the real SNA metric key, matching the member
// metrics page.
const centralityMetrics = getMetrics([
  "inDegreeCentrality",
  "PageRank",
  "hitsAuthority",
  "hitsHub",
  "betweennessCentrality",
  "closenessCentrality",
  "closenessBroadcastCentrality",
  "bridgingCentrality",
]);

// Get the Moreno metrics used to read the sociometric status code, bonus, and malus.
const [statusMetric, bonusMetric, malusMetric] = getMetrics(["ss", "bns", "mls"]);

// Define the sort fields for the summary table.
// Each field has a key (used in the code) and a label (shown in the UI).
const SORT_FIELDS = [
  { key: "id", label: "ID" },
  { key: "name", label: "Nome" },
  { key: "status", label: statusMetric.extendedLabel },
];

// The active ascending sort key (always one of the SORT_FIELDS keys).
const sortKey = ref("id");

// --- Composables --------

// --- Computed -----------
const members = computed(() => props.membersData?.members ?? []);

// Cards built once from the source data — independent of the active sort key.
const cards = computed(() => members.value.map(buildCard));

// A lightweight re-sort whenever `sortKey` changes; cards are NOT rebuilt.
const sortedCards = computed(() =>
  [...cards.value].sort((a, b) => compareCards(a, b, sortKey.value)),
);

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function selectSort(key) {
  sortKey.value = key;
}

function compareCards(a, b, key) {
  switch (key) {
    case "id":
      return String(a.id).localeCompare(String(b.id), "it", {
        numeric: true,
        sensitivity: "base",
      });
    case "name":
      return String(a.name ?? "").localeCompare(String(b.name ?? ""), "it", {
        sensitivity: "base",
      });
    case "status":
      return compareStatus(a, b);
    default:
      return 0;
  }
}

function compareStatus(a, b) {
  // Sort by the soft label first, then by bonus, then by malus.
  const byLabel = String(a.statusLabel ?? "").localeCompare(String(b.statusLabel ?? ""), "it", {
    sensitivity: "base",
  });
  if (byLabel !== 0) return byLabel;

  const byBonus = a.bonus - b.bonus;
  if (byBonus !== 0) return byBonus;

  return a.malus - b.malus;
}

function buildCard(member) {
  // Moreno metrics are used only to read the sociometric status code, bonus, and malus.
  const morenoIndex = readMemberIndex(props.morenoMetrics, member.id);
  const statusIndex = readMetricIndex(props.morenoMetrics, statusMetric.id);
  const statusCode = readRawScore(props.morenoMetrics, morenoIndex, statusIndex);
  const status = STATUS_UI[statusCode] ?? STATUS_UI["NaN"];

  const bonus = readRawScore(
    props.morenoMetrics,
    morenoIndex,
    readMetricIndex(props.morenoMetrics, bonusMetric.id),
  );
  const malus = readRawScore(
    props.morenoMetrics,
    morenoIndex,
    readMetricIndex(props.morenoMetrics, malusMetric.id),
  );

  // SNA metrics are used only to read the centrality ranks shown as dots.
  const snaIndex = readMemberIndex(props.snaMetrics, member.id);
  const metrics = centralityMetrics.map(({ label, id }) => {
    const metricIndex = readMetricIndex(props.snaMetrics, id);
    const rank = readRankScore(props.snaMetrics, snaIndex, metricIndex);
    return { label, active: rank === 1 || rank === 2 || rank === 3, isFirst: rank === 1 };
  });

  return {
    id: member.id,
    name: member.name,
    statusLabel: status.labelSoft,
    statusClass: status.text,
    bonus,
    malus,
    metrics,
  };
}
</script>

<template>
  <BasePage>
    <template #pageTitle>
      <h2 id="summary" class="text-[16pt]">Sintesi</h2>
    </template>

    <template #default>
      <section class="h-full overflow-hidden">
        <div class="flex h-full flex-col">
          <!-- On-screen sort controls (hidden in the printed report). -->
          <div
            class="pb-[2.5mm] flex shrink-0 flex-wrap items-center gap-[2mm] border-b border-line justify-end"
          >
            <span class="text-[8pt] font-medium uppercase tracking-[0.06em] text-muted">
              Ordina:
            </span>
            <button
              v-for="field in SORT_FIELDS"
              :key="field.key"
              type="button"
              class="inline-flex items-center rounded-full px-[2.5mm] py-[0.6mm] text-[8pt] font-medium transition-colors"
              :class="sortKey === field.key ? 'bg-line' : 'bg-white'"
              :aria-pressed="sortKey === field.key"
              @click="selectSort(field.key)"
            >
              {{ field.label }}
            </button>
          </div>

          <div
            v-if="sortedCards.length"
            class="grid grid-cols-[minmax(0,1fr)_17mm_36mm_max-content] items-center gap-[3mm] min-h-[5mm] border-b border-line text-[8pt] font-medium text-muteid py-2"
          >
            <span>Membro</span>
            <span class="text-center font-mono"
              >{{ bonusMetric.label }}/{{ malusMetric.label }}</span
            >
            <span>{{ statusMetric.extendedLabel }}</span>
            <div class="grid grid-flow-col auto-cols-[6mm] place-items-center font-mono">
              <span v-for="metric in centralityMetrics" :key="metric.id">{{ metric.label }}</span>
            </div>
          </div>

          <SummaryRow
            v-for="card in sortedCards"
            :key="card.id"
            :card="card"
            :class="{ 'py-[1.5mm]': sortedCards.length < 25 }"
          />
        </div>
      </section>
    </template>
  </BasePage>
</template>
