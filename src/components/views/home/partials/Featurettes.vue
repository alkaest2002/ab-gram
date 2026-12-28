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
    title: "app gratuita",
    text: "Open source, licenza MIT, gratis per sempre",
  }),
  Object.freeze({
    id: "easy",
    title: "app semplice",
    text: "Nessun account, niente da installare o configurare",
  }),
  Object.freeze({
    id: "privacy",
    title: "app attenta alla privacy",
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
  <div class="space-y-8 text-center sm:space-y-10">
    <header class="mx-auto space-y-6">
      <p class="eyebrow">Perché AB-Gram</p>
      <h2
        class="mx-auto max-w-[22ch] font-display text-section leading-[1.08] font-bold tracking-tight text-balance text-ink"
      >
        Un breve
        <span class="block">
          <span>manifesto</span>{{ " " }}
          <span
            class="text-accent italic [text-shadow:0_0_0.35em_color-mix(in_oklab,currentColor_28%,transparent)]"
            >ideologico</span
          >
        </span>
      </h2>
    </header>

    <ul class="mx-auto w-full">
      <li v-for="feature in FEATURES" :key="feature.id" class="flex flex-col items-center py-6">
        <span class="text-ink" aria-hidden="true">
          <PiggyIcon
            v-if="feature.id === 'free'"
            size="size-18"
            fill-class="fill-current"
            stroke-class="stroke-none"
            class="text-ink"
          />
          <SmileyIcon
            v-else-if="feature.id === 'easy'"
            size="size-18"
            :stroke-width="1"
            class="text-ink"
          />
          <ShieldIcon
            v-else-if="feature.id === 'privacy'"
            size="size-18"
            :stroke-width="1"
            class="text-ink"
          />
        </span>

        <h3 class="mt-3 tracking-normal text-xl text-ink">
          {{ feature.title }}
        </h3>

        <p class="max-w-[52ch] text-pretty">{{ feature.text }}</p>
      </li>
    </ul>
  </div>
</template>
