<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { RouterLink } from "vue-router";

import ArrowLeftIcon from "@/components/ui/icons/ArrowLeftIcon.vue";

// --- Constants ----------
const linkClass =
  "group flex h-full min-w-0 items-center gap-3 rounded-lg border border-line px-4 py-3.5 no-underline transition-colors hover:border-ink/40 focus-visible:border-accent";

// --- Props --------------
defineProps({
  // Previous doc page (`{ path, title }`), or `null` on the first page.
  prev: {
    type: Object,
    default: null,
  },
  // Next doc page (`{ path, title }`), or `null` on the last page.
  next: {
    type: Object,
    default: null,
  },
});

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
  <nav v-if="prev || next" class="-mt-6 px-6 lg:px-0 pb-2" aria-label="Pagine della documentazione">
    <ul class="grid grid-cols-1 gap-3 lg:grid-cols-2">
      <li v-if="prev" class="min-w-0 leading-normal">
        <RouterLink :to="prev.path" rel="prev" :class="linkClass">
          <span
            class="text-muted transition-[translate,color] group-hover:-translate-x-0.5 group-hover:text-accent"
          >
            <ArrowLeftIcon size="size-5" />
          </span>
          <span class="min-w-0">
            <span class="eyebrow block">indietro</span>
            <span
              class="mt-1 block font-medium text-ink transition-colors group-hover:text-accent lg:truncate"
            >
              {{ prev.title }}
            </span>
          </span>
        </RouterLink>
      </li>

      <li v-if="next" class="min-w-0 leading-normal lg:col-start-2">
        <RouterLink :to="next.path" rel="next" :class="[linkClass, 'flex-row-reverse']">
          <span
            class="rotate-180 text-muted transition-[translate,color] group-hover:translate-x-0.5 group-hover:text-accent"
          >
            <ArrowLeftIcon size="size-5" />
          </span>
          <span class="min-w-0 text-right">
            <span class="eyebrow block">avanti</span>
            <span
              class="mt-1 block font-medium text-ink transition-colors group-hover:text-accent lg:truncate"
            >
              {{ next.title }}
            </span>
          </span>
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>
