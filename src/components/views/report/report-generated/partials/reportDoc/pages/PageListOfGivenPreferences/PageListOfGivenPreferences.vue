<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import { useColumns } from "@/composables/report/useColumns";

import BasePage from "../BasePage.vue";

// --- Constants ----------
const CHIP_CLASS = Object.freeze({
  like: Object.freeze({
    mutual: "border-accent bg-accent/70 text-canvas",
    oneSided: "border-accent text-accent",
  }),
  dislike: Object.freeze({
    mutual: "border-reject bg-reject/70 text-canvas",
    oneSided: "border-reject text-reject",
  }),
});

// --- Props --------------
const props = defineProps({
  // Group members (`id`, `name`, `likes`, `dislikes`).
  members: { type: Array, default: () => [] },
  // `getEdgeTypes` result. Mutual chips are the type I and type IV pairs;
  // those lists are already computed, so this page only looks them up.
  edgeTypes: { type: Object, default: () => ({}) },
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
const preferenceRows = computed(() => withMutualFlags(props.members ?? [], props.edgeTypes));

const columns = useColumns(preferenceRows);

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
// Type I and type IV store each unordered pair once. A chip is mutual when
// its pair is in that list, regardless of which member is listed first.
function pairKey(a, b) {
  const left = String(a);
  const right = String(b);
  return left < right ? `${left}\0${right}` : `${right}\0${left}`;
}

function pairSet(edges) {
  return new Set((edges ?? []).map(([a, b]) => pairKey(a, b)));
}

function withMutualFlags(members, edgeTypes) {
  const mutualLikes = pairSet(edgeTypes?.typeI);
  const mutualDislikes = pairSet(edgeTypes?.typeIV);

  return members.map((member) => ({
    ...member,
    likes: (member.likes ?? []).map((id) => ({
      id,
      mutual: mutualLikes.has(pairKey(member.id, id)),
    })),
    dislikes: (member.dislikes ?? []).map((id) => ({
      id,
      mutual: mutualDislikes.has(pairKey(member.id, id)),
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
