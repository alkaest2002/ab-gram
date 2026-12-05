<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import BasePage from "../BasePage.vue";

import { useColumns } from "@/composables/report/useColumns";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // Members payload, including each member's likes and dislikes.
  membersData: { type: Object, required: true },
});

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
const members = props.membersData?.members ?? [];

// --- Injections ---------

// --- Composables --------
const columns = useColumns(members);

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <BasePage>
    <template #pageTitle>
      <h2 id="listOfPreferences" class="text-report-title">Scelte e rifiuti</h2>
    </template>

    <template #default>
      <section class="overflow-hidden">
        <div class="flex gap-x-10">
          <ul v-for="(column, i) in columns" :key="i" class="min-w-0 flex-1">
            <li v-for="row in column" :key="row.id" class="flex items-start gap-x-2.5 py-[1mm]">
              <span
                class="inline-flex h-5 min-w-7 shrink-0 items-center justify-center rounded-md border border-ink px-1.5 font-mono text-report-label font-semibold text-ink"
              >
                {{ row.id }}
              </span>

              <div class="flex min-w-0 flex-wrap gap-1">
                <span
                  v-for="like in row.likes"
                  :key="`l-${like}`"
                  class="inline-flex h-5 items-center rounded-md border border-accent px-1.5 font-mono text-report-label font-medium text-accent"
                >
                  + {{ like }}
                </span>
                <span
                  v-for="dislike in row.dislikes"
                  :key="`d-${dislike}`"
                  class="inline-flex h-5 items-center rounded-md border border-reject px-1.5 font-mono text-report-label font-medium text-reject"
                >
                  - {{ dislike }}
                </span>
                <span
                  v-if="!row.likes.length && !row.dislikes.length"
                  class="inline-flex h-5 items-center font-mono text-report-label text-muted"
                >
                  —
                </span>
              </div>
            </li>
          </ul>
        </div>
      </section>
    </template>
  </BasePage>
</template>
