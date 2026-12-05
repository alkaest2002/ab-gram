<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import BaseNotify from "./BaseNotify.vue";

// --- Props --------------

// --- Model --------------

// --- Emits --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
</script>

<template>
  <BaseNotify to="/group" replace>
    <template #errorNumber>415</template>
    <template #title> Il file non può essere caricato </template>
    <template #text> Controlla che i dati archiviati siano validi, poi riprova. </template>
    <template #buttonLabel> Torna all'app </template>
  </BaseNotify>
</template>
