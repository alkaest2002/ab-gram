<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, onUnmounted, provide } from "vue";

import { storeToRefs } from "pinia";

import { useAppStore } from "@/stores/app";
import { useReportStore } from "@/stores/report";
import { useGroupStore } from "@/stores/group";

import ReportCommandBar from "./partials/ReportCommandBar/ReportCommandBar.vue";
import ReportDoc from "./partials/reportDoc/ReportDoc.vue";
import { APP_VERSION_KEY } from "@/components/views/report/report-generated/partials/reportDoc/pages/reportPages.js";

// --- Constants ----------

// --- Props --------------

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------
const reportStore = useReportStore();
const groupStore = useGroupStore();
const { version: appVersion } = storeToRefs(useAppStore());

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------
provide(APP_VERSION_KEY, appVersion);

// --- Composables --------

// --- Computed -----------
const reportData = computed(() => ({
  appVersion: appVersion.value,
  membersData: {
    allMembersHaveNoDislikes: groupStore.allMembersHaveNoDislikes,
    allMembersHaveNoLikes: groupStore.allMembersHaveNoLikes,
    ...groupStore.$state,
  },
  analysisData: reportStore.$state,
}));

// --- Watchers -----------

// --- Lifecycle ----------
onUnmounted(() => reportStore.resetStore());

// --- Methods ------------
function handleRegenerateSnaPlot(plot) {
  reportStore.setSnaPlot(plot);
}

// --- Expose -------------
</script>

<template>
  <div>
    <ReportDoc :report-data="reportData" @regenerate-sna-plot="handleRegenerateSnaPlot" />
    <ReportCommandBar :report-data="reportData" />
  </div>
</template>
