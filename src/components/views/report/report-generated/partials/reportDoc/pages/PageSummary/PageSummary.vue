<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, ref } from "vue";

import { getMetrics } from "@/analysis/analysisRegistry.js";
import {
  rawScoreById,
  readMemberIndex,
  readMetricIndex,
  readRankScore,
} from "@/analysis/common/statsHelpers";
import { STATUS_UI } from "@/utils/report/sociometricStatusUI";

import BasePage from "../BasePage.vue";

import MemberSummary from "./MemberSummary.vue";

// --- Constants ----------
// Define the sort fields for the summary table.
// Each field has a key (used in the code) and a label (shown in the UI).
const SORT_FIELDS = Object.freeze([
  Object.freeze({ key: "memberId", label: "Id" }),
  Object.freeze({ key: "memberName", label: "Nome" }),
  Object.freeze({ key: "memberStatus", label: "Status sociometrico" }),
]);

// --- Props --------------
const props = defineProps({
  // Group members (`id`, `name`, `likes`, `dislikes`).
  members: { type: Array, default: () => [] },
  // Individual-level Moreno metrics (likes + dislikes combined), used only to
  // read the sociometric status code.
  morenoMetrics: { type: Object, default: () => ({}) },
  // Individual-level SNA metrics for the choice ("likes") network, used to
  // read the centrality ranks shown as dots.
  snaMetrics: { type: Object, default: () => ({}) },
});

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
// The active ascending sort key (always one of the SORT_FIELDS keys).
const sortKey = ref("memberId");

// The centrality indicators, in the fixed reading order used by the row.
// They map the compact label to the real SNA metric key, matching the member
// metrics page.
const centralityMetrics = getMetrics([
  "inDegreeCentrality",
  "pageRank",
  "hitsAuthority",
  "hitsHub",
  "betweennessCentrality",
  "closenessCentrality",
  "closenessBroadcastCentrality",
  "bridgingCentrality",
]);

// Get the Moreno metrics used to read the sociometric status code, bonus, and malus.
const [statusMetric, bonusMetric, malusMetric] = getMetrics(["ss", "bns", "mls"]);

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
// Cards built once from the source data — independent of the active sort key.
const cards = computed(() => (props.members ?? []).map(buildCard));

// A lightweight re-sort whenever `sortKey` changes; cards are NOT rebuilt.
const sortedCards = computed(() =>
  [...cards.value].sort((a, b) => compareCards(a, b, sortKey.value)),
);

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function buildCard({ id: memberId, name: memberName }) {
  // Moreno metrics are used only to read the sociometric status code, bonus, and malus.
  const statusCode = rawScoreById(props.morenoMetrics, memberId, statusMetric.id);
  const { labelSoft: statusLabel, text: statusClass } = STATUS_UI[statusCode] ?? STATUS_UI["NaN"];
  const bonus = rawScoreById(props.morenoMetrics, memberId, bonusMetric.id);
  const malus = rawScoreById(props.morenoMetrics, memberId, malusMetric.id);

  // SNA metrics are used only to read the centrality ranks shown as dots.
  const snaMemberIndex = readMemberIndex(props.snaMetrics, memberId);
  const metrics = centralityMetrics.map(({ label, id: metricId }) => {
    const metricIndex = readMetricIndex(props.snaMetrics, metricId);
    const rank = readRankScore(props.snaMetrics, snaMemberIndex, metricIndex);
    return { label, active: rank === 1 || rank === 2 || rank === 3, isFirst: rank === 1 };
  });

  return { memberId, memberName, statusLabel, statusClass, bonus, malus, metrics };
}

// Sorting
function selectSort(key) {
  sortKey.value = key;
}

function compareCards(a, b, sortKey) {
  switch (sortKey) {
    case "memberId":
      return String(a.memberId).localeCompare(String(b.memberId), "it", {
        numeric: true,
        sensitivity: "base",
      });
    case "memberName":
      return String(a.memberName ?? "").localeCompare(String(b.memberName ?? ""), "it", {
        sensitivity: "base",
      });
    case "memberStatus":
      return compareStatus(a, b);
    default:
      return 0;
  }
}

function compareStatus(a, b) {
  // Sort by the soft label first.
  const byLabel = String(a.statusLabel ?? "").localeCompare(String(b.statusLabel ?? ""), "it", {
    sensitivity: "base",
  });
  // If no tie, return the label comparison result.
  if (byLabel !== 0) return byLabel;
  // On the same label, higher bonus comes first.
  const byBonus = b.bonus - a.bonus;
  if (byBonus !== 0) return byBonus;
  // On the same bonus, lower malus comes first.
  return a.malus - b.malus;
}

// --- Expose -------------
</script>

<template>
  <BasePage>
    <template #pageTitle>
      <h2 id="summary" class="text-report-title">Sintesi</h2>
    </template>

    <template #default>
      <section class="h-full overflow-hidden">
        <div class="flex h-full flex-col">
          <!-- On-screen sort controls (hidden in the printed report). -->
          <div
            class="pb-[2.5mm] flex shrink-0 flex-wrap items-center gap-[2mm] border-b border-line justify-end"
          >
            <span class="text-report-caption font-medium uppercase tracking-wider text-muted">
              Ordina:
            </span>
            <button
              v-for="field in SORT_FIELDS"
              :key="field.key"
              type="button"
              tabindex="-1"
              class="inline-flex items-center rounded-md px-[3mm] py-[1mm] text-report-caption font-medium transition-colors"
              :class="sortKey === field.key ? 'bg-line' : 'bg-canvas'"
              :aria-pressed="sortKey === field.key"
              @click="selectSort(field.key)"
            >
              {{ field.label }}
            </button>
          </div>

          <div
            v-if="sortedCards.length"
            class="grid grid-cols-[minmax(0,1fr)_17mm_36mm_max-content] items-center gap-[3mm] min-h-[5mm] border-b border-line text-report-caption font-medium text-muteid py-2"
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

          <MemberSummary
            v-for="card in sortedCards"
            :key="card.memberId"
            :card="card"
            :class="{ 'py-[1.5mm]': sortedCards.length < 25 }"
          />
        </div>
      </section>
    </template>
  </BasePage>
</template>
