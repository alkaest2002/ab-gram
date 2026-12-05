<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import BaseNotify from "./BaseNotify.vue";

// --- Constants ----------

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

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <BaseNotify to="/group" replace>
    <template #errorNumber>499</template>
    <template #title> Generazione interrotta </template>
    <template #text> I dati inseriti non sono andati persi. Riprova quando vuoi. </template>
    <template #buttonLabel> Torna all'app </template>
  </BaseNotify>
</template>
