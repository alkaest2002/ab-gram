<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { onBeforeUnmount, onMounted, useTemplateRef } from "vue";

import { useRouter } from "vue-router";

import { useGroupStore } from "@/stores/group";

import ArrowLeftIcon from "@/components/ui/icons/ArrowLeftIcon.vue";
import CommandBarMap from "./CommandBarMap.vue";

import { useDisclosure } from "@/composables/useDisclosure";
import { useDownload } from "@/composables/useDownload";
import { useExport } from "@/composables/useExport";

// --- Constants ----------
const commandButtonClass =
  "inline-flex size-11 items-center justify-center rounded-full bg-(--command-surface) shadow-lg backdrop-blur-md";

// --- Props --------------
defineProps({
  // Generated report, including the members section the command bar jumps through.
  reportData: {
    type: Object,
    required: true,
  },
});

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------
const router = useRouter();

// --- Stores -------------
const groupStore = useGroupStore();

// --- TemplateRefs -------
const mapAnchor = useTemplateRef("mapAnchor");
const mapButton = useTemplateRef("mapButton");

// --- State --------------

// --- Injections ---------

// --- Composables --------
const { downloadJson } = useDownload();
const { exportStores } = useExport();
const reportMap = useDisclosure(false, { lockScroll: false });

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------
onMounted(() => document.addEventListener("pointerdown", dismissOutside));
onBeforeUnmount(() => document.removeEventListener("pointerdown", dismissOutside));

// --- Methods ------------
function dismissOutside(event) {
  if (reportMap.isOpen.value && !mapAnchor.value.contains(event.target)) reportMap.close();
}

function goBack() {
  router.replace({ name: "group" });
}

function printReport() {
  window.print();
}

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
  <div
    class="fixed inset-x-0 bottom-0 z-30 flex justify-center gap-1 px-6 pb-6 [--command-surface:var(--color-ink)] print:hidden"
    role="toolbar"
    aria-label="Comandi del report"
  >
    <button
      type="button"
      :class="commandButtonClass"
      aria-label="Torna al sociogramma"
      title="Torna al sociogramma"
      @click="goBack"
    >
      <ArrowLeftIcon :size="'size-7'" :stroke-class="'stroke-canvas'" />
    </button>
    <div ref="mapAnchor" class="relative flex" @keydown.esc="mapButton.focus()">
      <button
        ref="mapButton"
        type="button"
        :class="commandButtonClass"
        aria-label="Indice del report"
        title="Indice del report"
        aria-controls="report-toc"
        :aria-expanded="reportMap.isOpen.value"
        @click="reportMap.toggle"
      >
        <svg
          class="size-7 text-canvas"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          aria-hidden="true"
        >
          <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" stroke-linejoin="round" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      </button>
      <CommandBarMap
        v-if="reportMap.isOpen.value"
        :members-data="reportData.membersData"
        @select="reportMap.close"
      />
    </div>
    <button
      type="button"
      :class="commandButtonClass"
      aria-label="Genera PDF"
      title="Genera PDF"
      @click="printReport"
    >
      <span class="text-xs leading-none font-semibold tracking-wide text-canvas">PDF</span>
    </button>
    <button
      type="button"
      :class="commandButtonClass"
      aria-label="Scarica JSON"
      title="Scarica JSON"
      @click="downloadReport"
    >
      <span class="text-xs leading-none font-semibold tracking-wide text-canvas">JSON</span>
    </button>
  </div>
</template>
