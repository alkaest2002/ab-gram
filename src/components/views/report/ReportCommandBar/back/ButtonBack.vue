<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { useRouter } from "vue-router";

import ArrowLeftIcon from "@/components/ui/icons/ArrowLeftIcon.vue";

// --- Constants ----------
const commandButtonClass =
  "inline-flex size-11 items-center justify-center rounded-full bg-(--command-surface) shadow-lg backdrop-blur-md";

// --- Props --------------

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------
const router = useRouter();

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function goBack() {
  router.replace({ name: "group" });
}

// --- Expose -------------
</script>

<template>
  <button
    type="button"
    :class="commandButtonClass"
    aria-label="Torna al sociogramma"
    title="Torna al sociogramma"
    @click="goBack"
  >
    <ArrowLeftIcon :size="'size-7'" :stroke-class="'stroke-canvas'" />
  </button>
</template>
