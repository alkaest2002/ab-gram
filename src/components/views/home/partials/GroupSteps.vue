<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import GroupChoicesIcon from "@/components/ui/icons/GroupChoicesIcon.vue";
import GroupGroupIcon from "@/components/ui/icons/GroupGroupIcon.vue";
import GroupInterventionIcon from "@/components/ui/icons/GroupInterventionIcon.vue";
import GroupReportIcon from "@/components/ui/icons/GroupReportIcon.vue";

// --- Constants ----------
const STEPS = Object.freeze([
  Object.freeze({
    title: "1. Gruppo",
    text: "Inserisci i membri del gruppo che intendi studiare.",
    icon: GroupGroupIcon,
  }),
  Object.freeze({
    title: "2. Scelte e rifiuti",
    text: "Indica le scelte e i rifiuti di tutti i membri del gruppo.",
    icon: GroupChoicesIcon,
  }),
  Object.freeze({
    title: "3. Report",
    text: "AB-Gram calcola, in automatico, indici numerici e grafici.",
    icon: GroupReportIcon,
  }),
  Object.freeze({
    title: "4. Intervento",
    text: "Usa il report per progettare attività educative mirate.",
    icon: GroupInterventionIcon,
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
      <p class="eyebrow">4 passaggi</p>
      <h2
        class="mx-auto max-w-[22ch] font-display text-section leading-[1.08] font-bold tracking-tight text-balance text-ink"
      >
        Dal gruppo
        <span class="block">all’intervento <em class="text-accent">educativo</em></span>
      </h2>
    </header>

    <!-- Tinted tiles; the dot grid repeats the sociogram's stage. Read in order: an ordered list. -->
    <ol class="mx-auto grid list-none grid-cols-1 gap-4 p-0 text-left lg:grid-cols-2">
      <!--
        Horizontal tile: a fixed-width icon panel, then the text. The icons have different
        widths inside the same viewBox, so each is centred in its panel and the panels, not the
        drawings, line up from tile to tile.
      -->
      <li
        v-for="step in STEPS"
        :key="step.title"
        class="grid grid-cols-[6.5rem_1fr] items-stretch overflow-hidden rounded-[0.875rem] bg-[color-mix(in_oklab,var(--color-accent)_5%,var(--color-canvas))] p-6 sm:grid-cols-[11rem_1fr]"
      >
        <!-- Icon on a dot grid that fades out toward the edges. -->
        <div
          class="relative isolate grid min-h-30 place-items-center sm:min-h-36 before:absolute before:inset-0 before:-z-10 before:bg-[radial-gradient(color-mix(in_oklab,var(--color-accent)_30%,transparent)_1px,transparent_1px)] before:bg-center before:background-size[18px_18px] before:mask-[radial-gradient(ellipse_at_50%_50%,#000_30%,transparent_75%)]"
        >
          <component :is="step.icon" size="h-12 w-auto sm:h-16" :stroke-width="1.4" />
        </div>

        <div class="self-center py-5 pr-5 sm:py-6 sm:pr-8 sm:pl-1">
          <h3 class="text-xl font-semibold text-ink">
            {{ step.title }}
          </h3>
          <p class="mt-1 max-w-[30ch] text-sm text-pretty text-muted">
            {{ step.text }}
          </p>
        </div>
      </li>
    </ol>
  </div>
</template>
