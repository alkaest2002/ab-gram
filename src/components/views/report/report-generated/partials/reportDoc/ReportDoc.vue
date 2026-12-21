<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, provide, ref } from "vue";

import { REPORT_PAGES_KEY } from "@/components/views/report/report-generated/partials/reportDoc/pages/reportPages.js";

import PageCover from "./pages/PageCover/PageCover.vue";
import PageEdgeTypes from "./pages/PageEdgeTypes/PageEdgeTypes.vue";
import PageGlossary from "./pages/PageGlossary/PageGlossary.vue";
import PageGroupMetrics from "./pages/PageGroupMetrics/PageGroupMetrics.vue";
import PageListOfGivenPreferences from "./pages/PageListOfGivenPreferences/PageListOfGivenPreferences.vue";
import PageListOfMembers from "./pages/PageListOfMembers/PageListOfMembers.vue";
import PageMemberMetrics from "./pages/PageMemberMetrics/PageMemberMetrics.vue";
import PageOfReceivedPreferences from "./pages/PageOfReceivedPreferences/PageOfReceivedPreferences.vue";
import PageRankDistribution from "./pages/PageRankDistribution/PageRankDistribution.vue";
import PageSnaStructures from "./pages/PageSnaStructures/PageSnaStructures.vue";
import PageSummary from "./pages/PageSummary/PageSummary.vue";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // Generated report handed to the printed document.
  reportData: { type: Object, required: true },
});

// --- Model --------------

// --- Emits --------------
const emit = defineEmits(["regenerate-sna-plot"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
// Pages register themselves as they mount. The count is reactive, so every
// footer can show "Pagina N di M" without manual numbering.
const totalPages = ref(0);

// --- Injections ---------
provide(REPORT_PAGES_KEY, {
  register() {
    totalPages.value += 1;
    return totalPages.value;
  },
  totalPages,
});

// --- Composables --------

// --- Computed -----------
// Moreno ego plots are keyed by member id; expose a lookup so each member page
// can pull its own plot without scanning the array in the template.
const egoPlotByMemberId = computed(() => {
  const plots = props.reportData?.analysisData?.morenoEgoGraphs ?? [];
  return Object.fromEntries(plots.map((plot) => [plot.memberId, plot]));
});

const members = computed(() => props.reportData?.membersData?.members ?? []);

const membersHaveNoPreferences = computed(
  () =>
    props.reportData.membersData.allMembersHaveNoDislikes &&
    props.reportData.membersData.allMembersHaveNoLikes,
);

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <article class="space-y-8 print:space-y-0">
    <!--
          The document is composed declaratively: each child below is one page.
          Add pages here — repeating a component renders the page again, and
          numbering stays correct via the registry provided above.
        -->

    <!-- ── Cover ──────────────────────────────────────────────────── -->
    <PageCover />

    <!-- ── Members ────────────────────────────────────────────────── -->
    <PageListOfMembers :members="members" />

    <!-- ── Given preferences ─────────────────────────────────────── -->
    <PageListOfGivenPreferences
      :members="members"
      :edge-types="reportData.analysisData?.edgeTypes ?? {}"
    />

    <!-- ── Received preferences ─────────────────────────────────── -->
    <PageOfReceivedPreferences :members="members" />

    <!-- Analysis pages are omitted when nobody expressed a preference. -->
    <template v-if="!membersHaveNoPreferences">
      <!-- ── Likes network ────────────────────────────────────────── -->
      <PageGroupMetrics
        type-of-sna="likes"
        :members="members"
        :sna-plot="reportData.analysisData?.snaLikesPlots?.[0] ?? null"
        :sna-metrics="reportData.analysisData?.snaLikesGroupLevelMetrics ?? {}"
        :node-info="reportData.analysisData?.snaLikesNodeInfo ?? []"
        @regenerate-sna-plot="emit('regenerate-sna-plot', $event)"
      >
        <template #default> Rete delle scelte </template>
      </PageGroupMetrics>

      <!-- ── Dislikes network ─────────────────────────────────────── -->
      <PageGroupMetrics
        v-if="!reportData.membersData.allMembersHaveNoDislikes"
        type-of-sna="dislikes"
        :members="members"
        :sna-plot="reportData.analysisData?.snaDislikesPlots?.[0] ?? null"
        :sna-metrics="reportData.analysisData?.snaDislikesGroupLevelMetrics ?? {}"
        :node-info="reportData.analysisData?.snaDislikesNodeInfo ?? []"
        @regenerate-sna-plot="emit('regenerate-sna-plot', $event)"
      >
        <template #default> Rete dei rifiuti </template>
      </PageGroupMetrics>

      <!-- ── Edge types ───────────────────────────────────────────── -->
      <PageEdgeTypes :edge-types="reportData.analysisData?.edgeTypes ?? {}" />

      <!-- ── SNA structures ───────────────────────────────────────── -->
      <PageSnaStructures :structures="reportData.analysisData?.snaLikesStructures ?? {}">
        <template #default> Strutture interne alla rete delle scelte </template>
      </PageSnaStructures>

      <!-- ── Member metrics ───────────────────────────────────────── -->
      <PageMemberMetrics
        v-for="member in members"
        :key="member.id"
        :member="member"
        :ego-plot="egoPlotByMemberId[member.id] ?? null"
        :moreno-metrics="reportData.analysisData?.morenoIndividualLevelMetrics ?? {}"
        :sna-metrics="reportData.analysisData?.snaLikesIndividualLevelMetrics ?? {}"
        :edge-types="reportData.analysisData?.edgeTypes ?? {}"
        :likes-structures="reportData.analysisData?.snaLikesStructures ?? {}"
      />

      <!-- ── Summary ──────────────────────────────────────────────── -->
      <PageSummary
        :members="members"
        :moreno-metrics="reportData.analysisData?.morenoIndividualLevelMetrics ?? {}"
        :sna-metrics="reportData.analysisData?.snaLikesIndividualLevelMetrics ?? {}"
      />

      <!-- ── Rank distribution ───────────────────────────────────── -->
      <PageRankDistribution
        :moreno-metrics="reportData.analysisData?.morenoIndividualLevelMetrics ?? {}"
        :sna-metrics="reportData.analysisData?.snaLikesIndividualLevelMetrics ?? {}"
      />

      <!-- ── Glossary ─────────────────────────────────────────────── -->
      <PageGlossary />
    </template>
  </article>
</template>
