<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { RouterLink } from "vue-router";

// --- Constants ----------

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
  <nav
    v-if="prev || next"
    class="mt-14 border-t border-line pt-6"
    aria-label="Pagine della documentazione"
  >
    <ul class="flex items-center justify-between gap-6">
      <li class="min-w-0 leading-normal pl-6">
        <RouterLink v-if="prev" :to="prev.path" class="group block text-left">
          <span class="block text-xs font-medium tracking-wider text-muted uppercase">
            indietro
          </span>
          <span
            class="mt-1 block truncate font-medium text-ink transition-colors group-hover:text-accent"
          >
            {{ prev.title }}
          </span>
        </RouterLink>
      </li>

      <li class="min-w-0 text-right leading-normal pr-6">
        <RouterLink v-if="next" :to="next.path" class="group block text-right">
          <span class="block text-xs font-medium tracking-wider text-muted uppercase">
            avanti
          </span>
          <span
            class="mt-1 block truncate font-medium text-ink transition-colors group-hover:text-accent"
          >
            {{ next.title }}
          </span>
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>
