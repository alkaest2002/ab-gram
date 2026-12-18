<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import StepHeader from "@/components/views/group/partials/common/StepHeader.vue";
import { useGroupNavigation } from "@/composables/groups/useGroupNavigation";
import { useGroupStore } from "@/stores/group";

import ImportProject from "./ImportProject.vue";
import LoadMembers from "./LoadMembers.vue";

// --- Constants ----------
const BROWSERS = Object.freeze([
  Object.freeze({ name: "Chrome (min ver. 111)", url: "https://www.google.com/chrome/" }),
  Object.freeze({ name: "Firefox (min ver. 114)", url: "https://www.mozilla.org/firefox/" }),
  Object.freeze({ name: "Edge (min ver. 111)", url: "https://www.microsoft.com/edge" }),
  Object.freeze({ name: "Safari (min ver. 16.2)", url: "https://www.apple.com/safari/" }),
]);

// --- Props --------------

// --- Model --------------

// --- Emits --------------
const emit = defineEmits(["group-go-to-step"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------
const groupStore = useGroupStore();

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------
const { goToStep } = useGroupNavigation(emit);

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
/**
 * Clear any previously loaded group data, then move to the given step.
 * @param {string} step
 */
function startFromScratch(step) {
  groupStore.resetStore();
  goToStep(step);
}

// --- Expose -------------
</script>

<template>
  <div class="space-y-3">
    <section class="card space-y-6">
      <StepHeader>
        <template #title>È la prima volta che usi l'app?</template>
        AB-Gram misura e visualizza le dinamiche relazionali dei gruppi sociali attraverso indici
        numerici e mappe visive.
      </StepHeader>

      <div class="h-px w-full bg-line" aria-hidden="true"></div>

      <LoadMembers @group-start-load-members="startFromScratch('loadMembers')" />

      <div class="h-px w-full bg-line" aria-hidden="true"></div>

      <ImportProject
        @group-start-import-project="startFromScratch('importProject')"
        @group-start-demo="goToStep('manageMembers')"
      />
    </section>

    <section
      class="rounded-lg border border-line bg-canvas text-muted p-5"
      role="note"
      aria-label="Avviso"
    >
      <p class="eyebrow flex items-center gap-1 text-muted">Avviso</p>
      <p class="mt-1.5 text-sm leading-relaxed text-muted">
        I dati AB-Gram vengono salvati nella memoria RAM: per evitare di perderli, ti consigliamo di
        <span class="font-medium"
          >non aggiornare la pagina e non usare i tasti Indietro e Avanti del browser</span
        >, mentre lavori. Se necessario, puoi comunque mettere in pausa il progetto e riprenderlo in
        un secondo momento.
      </p>
      <p class="mt-3 text-sm leading-relaxed text-muted">
        Tipo di browser e versioni minime:

        <a
          v-for="browser in BROWSERS"
          :key="browser.name"
          :href="browser.url"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`Apri il sito di ${browser.name}`"
          class="mx-1 text-xs text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
        >
          {{ browser.name }}
        </a>
      </p>
    </section>
  </div>
</template>
