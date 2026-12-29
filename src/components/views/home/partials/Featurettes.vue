<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import PiggyIcon from "@/components/ui/icons/PiggyIcon.vue";
import ShieldIcon from "@/components/ui/icons/ShieldIcon.vue";
import SmileyIcon from "@/components/ui/icons/SmileyIcon.vue";

// --- Constants ----------
const FEATURES = Object.freeze([
  Object.freeze({
    id: "free",
    title: "Gratuita",
    text: "Open source, licenza MIT, gratis per sempre",
  }),
  Object.freeze({
    id: "easy",
    title: "Semplice",
    text: "Nessun account, niente da installare o configurare",
  }),
  Object.freeze({
    id: "privacy",
    title: "Rispetta la privacy",
    text: "I dati restano memorizzati nel tuo dispositivo",
  }),
]);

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
  <div class="space-y-12 sm:space-y-16">
    <header class="mx-auto space-y-6">
      <p class="eyebrow">Perché AB-Gram</p>
      <h2
        class="mx-auto max-w-[22ch] font-display text-section leading-[1.08] font-bold tracking-tight text-balance text-ink"
      >
        Un breve
        <span class="block">manifesto <em class="text-accent">ideologico</em></span>
      </h2>
    </header>

    <ul
      class="mx-auto grid w-full grid-cols-1 divide-y divide-line border-y border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0"
    >
      <li
        v-for="feature in FEATURES"
        :key="feature.id"
        class="flex flex-col items-center px-4 py-8 sm:px-6 sm:py-12"
      >
        <span class="text-ink" aria-hidden="true">
          <PiggyIcon
            v-if="feature.id === 'free'"
            size="size-18"
            fill-class="fill-current"
            stroke-class="stroke-none"
          />
          <SmileyIcon v-else-if="feature.id === 'easy'" size="size-18" :stroke-width="1.2" />
          <ShieldIcon v-else-if="feature.id === 'privacy'" size="size-18" :stroke-width="1.2" />
        </span>

        <h3 class="mt-5 text-lg text-ink">{{ feature.title }}</h3>

        <p class="mt-1 max-w-[26ch] text-sm text-pretty text-muted">{{ feature.text }}</p>
      </li>
    </ul>
  </div>
</template>
