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
const PREFERENCE_TYPES = Object.freeze({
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
// Type I and type IV are already the mutual pairs. Look them up instead of
// decorating every preference with a mutual flag.
const mutualLikes = computed(() => pairKeysFromEdges(props.edgeTypes?.typeI));
const mutualDislikes = computed(() => pairKeysFromEdges(props.edgeTypes?.typeIV));

const columns = useColumns(() => props.members ?? []);

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function pairKeysFromEdges(edges) {
  // Index each edge once so lookup does not depend on listed order.
  return new Set(
    (edges ?? []).map(([memberSourceId, memberTargetId]) =>
      unorderedPairKey(memberSourceId, memberTargetId),
    ),
  );
}

function unorderedPairKey(memberId, otherId) {
  // Sort the ids so A\0B and B\0A share one key. `\0` cannot appear in an id.
  const left = String(memberId);
  const right = String(otherId);
  return left < right ? `${left}\0${right}` : `${right}\0${left}`;
}

function chipClass(preferenceType, memberSourceId, memberTargetId) {
  // Mutual likes are type I; mutual dislikes are type IV.
  const mutualPairs = preferenceType === "like" ? mutualLikes.value : mutualDislikes.value;
  // Either direction of the pair counts as mutual.
  const mutual = mutualPairs.has(unorderedPairKey(memberSourceId, memberTargetId));
  return PREFERENCE_TYPES[preferenceType][mutual ? "mutual" : "oneSided"];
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
            <li
              v-for="member in column"
              :key="member.id"
              class="flex items-start gap-x-2.5 py-[1mm]"
            >
              <span
                class="inline-flex h-5 min-w-7 shrink-0 items-center justify-center rounded-md border border-ink px-1.5 font-mono text-report-label font-semibold text-ink"
              >
                {{ member.id }}
              </span>

              <div class="flex min-w-0 flex-wrap gap-1">
                <span
                  v-for="likedMemberId in member.likes ?? []"
                  :key="`l-${likedMemberId}`"
                  class="inline-flex h-5 items-center rounded-md border px-1.5 font-mono text-report-label font-medium"
                  :class="chipClass('like', member.id, likedMemberId)"
                >
                  + {{ likedMemberId }}
                </span>
                <span
                  v-for="dislikedMemberId in member.dislikes ?? []"
                  :key="`d-${dislikedMemberId}`"
                  class="inline-flex h-5 items-center rounded-md border px-1.5 font-mono text-report-label font-medium"
                  :class="chipClass('dislike', member.id, dislikedMemberId)"
                >
                  - {{ dislikedMemberId }}
                </span>
                <span
                  v-if="!member.likes?.length && !member.dislikes?.length"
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
