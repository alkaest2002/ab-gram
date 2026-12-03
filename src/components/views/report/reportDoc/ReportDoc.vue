<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, provide, ref } from "vue";

import PageCover from "@/components/views/report/reportDoc/pages/PageCover/PageCover.vue";
import PageListOfMembers from "@/components/views/report/reportDoc/pages/PageListOfMembers/PageListOfMembers.vue";
import PageListOfPreferences from "@/components/views/report/reportDoc/pages/PageListOfPreferences/PageListOfPreferences.vue";
import PageSnaGroupMetrics from "@/components/views/report/reportDoc/pages/PageSnaGroupMetrics/PageSnaGroupMetrics.vue";
import PageSnaStructures from "@/components/views/report/reportDoc/pages/PageSnaStructures/PageSnaStructures.vue";
import PageEdgeTypes from "@/components/views/report/reportDoc/pages/PageEdgeTypes/PageEdgeTypes.vue";
import PageMemberMetrics from "@/components/views/report/reportDoc/pages/PageMemberMetrics/PageMemberMetrics.vue";
import PageSummary from "@/components/views/report/reportDoc/pages/PageSummary/PageSummary.vue";
import PageRankDistribution from "./pages/PageRankDistribution/PageRankDistribution.vue";
import PageGlossary from "@/components/views/report/reportDoc/pages/PageGlossary/PageGlossary.vue";
import { REPORT_PAGES_KEY } from "@/components/views/report/reportDoc/pages/reportPages.js";

// --- Props --------------
const props = defineProps({
  // Generated report handed to the printed document.
  reportData: { type: Object, required: true },
});

// --- Emits --------------
const emit = defineEmits(["regenerate-sna-plot"]);

// --- Routers ------------

// --- Stores -------------

// --- State --------------
// Pages register themselves as they mount. The count is reactive, so every
// footer can show "Pagina N di M" without manual numbering.
const totalPages = ref(0);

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

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
</script>

<template>
  <article class="space-y-8 print:space-y-0">
    <!--
          The document is composed declaratively: each child below is one page.
          Add pages here — repeating a component renders the page again, and
          numbering stays correct via the registry provided above.
        -->
    <PageCover />
    <PageListOfMembers :members-data="reportData.membersData" />
    <PageListOfPreferences :members-data="reportData.membersData" />
    <PageSnaGroupMetrics
      type-of-sna="likes"
      :members="members"
      :sna-plot="reportData.analysisData?.snaLikesPlots?.[0] ?? null"
      :sna-metrics="reportData.analysisData?.snaLikesGroupLevelMetrics ?? {}"
      :moreno-metrics="reportData.analysisData?.morenoGroupLevelMetrics ?? {}"
      :node-info="reportData.analysisData?.snaLikesNodeInfo ?? []"
      @regenerate-sna-plot="emit('regenerate-sna-plot', $event)"
    />
    <PageSnaGroupMetrics
      v-if="!reportData.membersData.allMembersHaveNoDislikes"
      type-of-sna="dislikes"
      :members="members"
      :sna-plot="reportData.analysisData?.snaDislikesPlots?.[0] ?? null"
      :sna-metrics="reportData.analysisData?.snaDislikesGroupLevelMetrics ?? {}"
      :moreno-metrics="reportData.analysisData?.morenoGroupLevelMetrics ?? {}"
      :node-info="reportData.analysisData?.snaDislikesNodeInfo ?? []"
      @regenerate-sna-plot="emit('regenerate-sna-plot', $event)"
    />
    <PageEdgeTypes :edge-types="reportData.analysisData?.edgeTypes ?? {}" />
    <PageSnaStructures
      type-of-sna="likes"
      :structures="reportData.analysisData?.snaLikesStructures ?? {}"
    />
    <PageMemberMetrics
      v-for="member in members"
      :key="member.id"
      :member="member"
      :ego-plot="egoPlotByMemberId[member.id] ?? null"
      :moreno-metrics="reportData.analysisData?.morenoIndividualLevelMetrics ?? {}"
      :sna-metrics="reportData.analysisData?.snaLikesIndividualLevelMetrics ?? {}"
      :edge-types="reportData.analysisData?.edgeTypes ?? {}"
      :likes-structures="reportData.analysisData?.snaLikesStructures ?? {}"
      :dislikes-structures="reportData.analysisData?.snaDislikesStructures ?? {}"
    />
    <PageSummary
      :members-data="reportData.membersData"
      :moreno-metrics="reportData.analysisData?.morenoIndividualLevelMetrics ?? {}"
      :sna-metrics="reportData.analysisData?.snaLikesIndividualLevelMetrics ?? {}"
    />
    <PageRankDistribution
      :moreno-metrics="reportData.analysisData?.morenoIndividualLevelMetrics ?? {}"
      :sna-metrics="reportData.analysisData?.snaLikesIndividualLevelMetrics ?? {}"
    />
    <PageGlossary />
  </article>
</template>
