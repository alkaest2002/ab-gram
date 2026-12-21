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
// Choices each member expressed. chipClass uses these instead of a mutual flag.
const likesByMember = computed(() => preferenceSetByMember(props.members, "likes"));
const dislikesByMember = computed(() => preferenceSetByMember(props.members, "dislikes"));

// Invert expressed choices so each chip belongs to the receiver, not the giver.
const receivedLikes = computed(() => preferenceReceivedByMember(props.members, "likes"));
const receivedDislikes = computed(() => preferenceReceivedByMember(props.members, "dislikes"));

const columns = useColumns(() => props.members ?? []);

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function preferenceSetByMember(members, preference) {
  return new Map((members ?? []).map((member) => [member.id, new Set(member[preference] ?? [])]));
}

function preferenceReceivedByMember(members, preference) {
  const received = new Map((members ?? []).map((member) => [member.id, []]));
  for (const member of members ?? []) {
    for (const memberId of member[preference] ?? []) {
      // Skip a choice aimed at someone outside the group.
      received.get(memberId)?.push(member.id);
    }
  }
  return received;
}

function chipClass(preferenceType, memberTargetId, memberSourceId) {
  // Mutual when the receiver returned the same preference.
  const given = preferenceType === "like" ? likesByMember.value : dislikesByMember.value;
  const mutual = given.get(memberTargetId)?.has(memberSourceId) ?? false;
  return PREFERENCE_TYPES[preferenceType][mutual ? "mutual" : "oneSided"];
}

// --- Expose -------------
</script>

<template>
  <BasePage>
    <template #pageTitle>
      <h2 id="listOfReceivedPreferences" class="text-report-title">Scelte e rifiuti ricevuti</h2>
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
                  v-for="likingMemberId in receivedLikes.get(member.id) ?? []"
                  :key="`l-${likingMemberId}`"
                  class="inline-flex h-5 items-center rounded-md border px-1.5 font-mono text-report-label font-medium"
                  :class="chipClass('like', member.id, likingMemberId)"
                >
                  + {{ likingMemberId }}
                </span>
                <span
                  v-for="dislikingMemberId in receivedDislikes.get(member.id) ?? []"
                  :key="`d-${dislikingMemberId}`"
                  class="inline-flex h-5 items-center rounded-md border px-1.5 font-mono text-report-label font-medium"
                  :class="chipClass('dislike', member.id, dislikingMemberId)"
                >
                  - {{ dislikingMemberId }}
                </span>
                <span
                  v-if="
                    !receivedLikes.get(member.id)?.length &&
                    !receivedDislikes.get(member.id)?.length
                  "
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
