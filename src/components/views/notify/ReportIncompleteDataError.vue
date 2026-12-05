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
    <template #errorNumber>422</template>
    <template #title> Dati incompleti </template>
    <template #text> Completa i dati del gruppo prima di generare il report. </template>
    <template #buttonLabel> Torna all'app </template>
  </BaseNotify>
</template>
