<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import AppSpinner from "@/components/ui/AppSpinner.vue";
import BaseClickButton from "@/components/ui/BaseClickButton.vue";

// --- Constants ----------

// --- Props --------------

// --- Model --------------

// --- Emits --------------
const emit = defineEmits(["stop-generating-report"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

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

    <BaseClickButton button-variant="outline" @click="emit('stop-generating-report')">
      Interrompi
    </BaseClickButton>
  </div>
</template>
