<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import BaseNotify from "../notify/BaseNotify.vue";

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
  <BaseNotify to="/">
    <template #errorNumber>404</template>
    <template #title> Pagina non trovata </template>
    <template #text> La pagina richiesta non esiste o è stato spostata. </template>
    <template #buttonLabel> Torna alla home </template>
  </BaseNotify>
</template>
