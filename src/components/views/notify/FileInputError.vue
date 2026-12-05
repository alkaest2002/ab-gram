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
    <template #errorNumber>415</template>
    <template #title> Il file non può essere caricato </template>
    <template #text> Controlla che i dati archiviati siano validi, poi riprova. </template>
    <template #buttonLabel> Torna all'app </template>
  </BaseNotify>
</template>
