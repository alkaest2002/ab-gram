<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import ButtonBack from "./buttons/ButtonBack.vue";
import ButtonMap from "./buttons/map/ButtonMap.vue";
import ButtonPDF from "./buttons/ButtonPDF.vue";
import ButtonJSON from "./buttons/ButtonJSON.vue";

// --- Constants ----------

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
  <div
    class="fixed inset-x-0 bottom-0 z-30 flex justify-center gap-1 px-6 pb-6 [--command-surface:var(--color-ink)] print:hidden"
    role="toolbar"
    aria-label="Comandi del report"
  >
    <ButtonBack />
    <ButtonMap :members-data="reportData.membersData" />
    <ButtonPDF />
    <ButtonJSON />
  </div>
</template>
