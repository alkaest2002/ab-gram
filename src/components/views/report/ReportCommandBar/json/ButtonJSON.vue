<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { useDownload } from "@/composables/useDownload";
import { useExport } from "@/composables/useExport";

// --- Constants ----------
const commandButtonClass =
  "inline-flex size-11 items-center justify-center rounded-full bg-(--command-surface) shadow-lg backdrop-blur-md";

// --- Props --------------

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------
const { downloadJson } = useDownload();
const { exportStores } = useExport();

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function downloadReport() {
  const shouldNotRedact = import.meta.env.DEV;
  const redactProps = shouldNotRedact ? [] : [".members[].name"];
  const reportData = exportStores([
    { store: "app", includeProps: [".version"] },
    { store: "group", redactProps },
    { store: "report", excludeProps: [".morenoIndividualLevelMetrics.impactThresholds"] },
  ]);
  downloadJson(reportData, "report-data", "application/json", true, false);
}

// --- Expose -------------
</script>

<template>
  <button
    type="button"
    :class="commandButtonClass"
    aria-label="Scarica JSON"
    title="Scarica JSON"
    @click="downloadReport"
  >
    <span class="text-xs leading-none font-semibold tracking-wide text-canvas">JSON</span>
  </button>
</template>
