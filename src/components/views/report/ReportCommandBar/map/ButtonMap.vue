<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { onBeforeUnmount, onMounted, useTemplateRef } from "vue";

import MapPanel from "./MapPanel.vue";

import { useDisclosure } from "@/composables/useDisclosure";

// --- Constants ----------
const commandButtonClass =
  "inline-flex size-11 items-center justify-center rounded-full bg-(--command-surface) shadow-lg backdrop-blur-md";

// --- Props --------------
defineProps({
  // Report members payload used to build the jump lists.
  membersData: { type: Object, required: true },
});

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------
const mapAnchor = useTemplateRef("mapAnchor");
const mapButton = useTemplateRef("mapButton");

// --- State --------------

// --- Injections ---------

// --- Composables --------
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

// --- Expose -------------
</script>

<template>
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
    <MapPanel v-if="reportMap.isOpen.value" :members-data="membersData" @select="reportMap.close" />
  </div>
</template>
