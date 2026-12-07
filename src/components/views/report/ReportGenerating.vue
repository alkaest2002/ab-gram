<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { onBeforeMount, onBeforeUnmount } from "vue";

import { useRouter } from "vue-router";

import { useReportStore } from "@/stores/report";
import { useGroupStore } from "@/stores/group";

import AppSpinner from "@/components/ui/AppSpinner.vue";
import BaseClickButton from "@/components/ui/BaseClickButton.vue";

import { createReportWorker } from "@/workers/workerHelpers";

// --- Constants ----------

// --- Props --------------

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------
const router = useRouter();

// --- Stores -------------
const reportStore = useReportStore();
const groupStore = useGroupStore();

// --- TemplateRefs -------

// --- State --------------
/** @type {Worker | null} Active report generation worker. */
let worker = null;

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------
onBeforeMount(() => {
  reportStore.setStatus("generating");
  try {
    startGeneration();
  } catch (error) {
    console.error("Could not start report generation:", error);
    stopWorker();
    failGeneration();
  }
});

onBeforeUnmount(cancelGeneration);

// --- Methods ------------
function startGeneration() {
  worker = createReportWorker();

  // Worker lifecycle: a script load or execution failure is not a reply.
  worker.onerror = (event) => {
    console.error("Report worker failed:", {
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
      error: event.error,
    });
    stopWorker();
    failGeneration();
  };

  // Worker → main thread: the reply contains either the analysis or a reported error.
  worker.onmessage = (event) => {
    const { data } = event;
    stopWorker();

    if (data?.error) {
      failGeneration();
      return;
    }

    reportStore.setAnalysis(data);
    reportStore.setStatus("generated");
    router.replace({ name: "reportGenerated" });
  };

  // Worker → main thread: a message that cannot be deserialized is not a reply.
  worker.onmessageerror = (event) => {
    console.error("Main thread could not deserialize the report worker's reply:", event);
    stopWorker();
    failGeneration();
  };

  // Main thread → worker: send a plain snapshot, not Vue's reactive members.
  const members = JSON.parse(JSON.stringify(groupStore.members));
  worker.postMessage({ members });
}

function failGeneration() {
  reportStore.setStatus("error");
  router.replace({ name: "reportError", query: { to: "/group" } });
}

function cancelGeneration() {
  stopWorker();
  if (reportStore.status === "generating") reportStore.setStatus("idle");
}

function stopGeneration() {
  cancelGeneration();
  router.replace({ name: "reportStopped", query: { to: "/group" } });
}

function stopWorker() {
  if (worker) {
    worker.onmessage = worker.onerror = worker.onmessageerror = null;
    worker.terminate();
    worker = null;
  }
}

// --- Expose -------------
</script>

<template>
  <div class="flex w-full max-w-xl flex-col items-center gap-6 text-center">
    <AppSpinner size="xl">
      <div class="space-y-3">
        <p class="font-mono text-xs font-medium tracking-widest uppercase text-muted">Report</p>
        <h2 class="text-3xl">Generazione in corso</h2>
        <p class="mx-auto max-w-[46ch] text-lg">
          Il report è in fase di generazione. L'operazione può richiedere qualche istante.
        </p>
      </div>
    </AppSpinner>

    <BaseClickButton button-variant="outline" @click="stopGeneration">
      Interrompi
    </BaseClickButton>
  </div>
</template>
