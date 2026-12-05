<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import BaseNotify from "./BaseNotify.vue";

import { useDownload } from "@/composables/useDownload";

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
const { download } = useDownload();

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function downloadErrors(errors) {
  download(errors.join("\n"), "group-validation-errors", "text/plain");
}

// --- Expose -------------
</script>

<template>
  <BaseNotify to="/docs">
    <template #errorNumber>422</template>
    <template #title> Errore di validazione </template>
    <template #text="{ notifyData }">
      Controlla che i dati rispettino i requisiti e i vincoli richiesti, poi riprova.
      <button
        v-if="notifyData && notifyData.length"
        type="button"
        class="mt-3 block text-accent underline underline-offset-4 hover:text-accent/80"
        @click="downloadErrors(notifyData)"
      >
        Scarica l'elenco degli errori
      </button>
    </template>
    <template #buttonLabel> Consulta la documentazione </template>
  </BaseNotify>
</template>
