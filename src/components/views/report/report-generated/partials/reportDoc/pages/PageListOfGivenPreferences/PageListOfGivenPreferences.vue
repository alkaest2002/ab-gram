<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import BasePage from "../BasePage.vue";

import { useColumns } from "@/composables/report/useColumns";

// --- Constants ----------
const CHIP_CLASS = {
  like: {
    mutual: "border-accent bg-accent/70 text-canvas",
    oneSided: "border-accent text-accent",
  },
  dislike: {
    mutual: "border-reject bg-reject/70 text-canvas",
    oneSided: "border-reject text-reject",
  },
};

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

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
const preferenceRows = computed(() => withMutualFlags(props.membersData?.members ?? []));

const columns = useColumns(preferenceRows);

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function withMutualFlags(members) {
  const likesById = new Map(members.map((member) => [member.id, new Set(member.likes ?? [])]));
  const dislikesById = new Map(
    members.map((member) => [member.id, new Set(member.dislikes ?? [])]),
  );

  return members.map((member) => ({
    ...member,
    likes: (member.likes ?? []).map((id) => ({
      id,
      mutual: likesById.get(id)?.has(member.id) ?? false,
    })),
    dislikes: (member.dislikes ?? []).map((id) => ({
      id,
      mutual: dislikesById.get(id)?.has(member.id) ?? false,
    })),
  }));
}

function chipClass(kind, mutual) {
  return CHIP_CLASS[kind][mutual ? "mutual" : "oneSided"];
}

// --- Expose -------------
</script>

<template>
  <BasePage>
    <template #pageTitle>
      <h2 id="listOfGivenPreferences" class="text-report-title">Scelte e rifiuti espressi</h2>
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
                  :key="`l-${like.id}`"
                  class="inline-flex h-5 items-center rounded-md border px-1.5 font-mono text-report-label font-medium"
                  :class="chipClass('like', like.mutual)"
                >
                  + {{ like.id }}
                </span>
                <span
                  v-for="dislike in row.dislikes"
                  :key="`d-${dislike.id}`"
                  class="inline-flex h-5 items-center rounded-md border px-1.5 font-mono text-report-label font-medium"
                  :class="chipClass('dislike', dislike.mutual)"
                >
                  - {{ dislike.id }}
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
