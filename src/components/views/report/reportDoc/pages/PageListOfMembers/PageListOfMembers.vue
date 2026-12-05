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
  // Members payload for the name list.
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
      <h2 id="listOfMembers" class="text-report-title">Nominativi</h2>
    </template>

    <template #default>
      <section class="overflow-hidden">
        <div class="flex gap-x-10">
          <ul v-for="(column, i) in columns" :key="i" class="min-w-0 flex-1">
            <li
              v-for="member in column"
              :key="member.id"
              class="flex items-center gap-x-2.5 py-[1mm]"
            >
              <span
                class="inline-flex h-5 min-w-7 shrink-0 items-center justify-center rounded-md border border-ink px-1.5 font-mono text-report-label font-semibold text-ink"
              >
                {{ member.id }}
              </span>
              <span class="min-w-0 truncate text-ink text-report-label">{{ member.name }}</span>
            </li>
          </ul>
        </div>
      </section>
    </template>
  </BasePage>
</template>
