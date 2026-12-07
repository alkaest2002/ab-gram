<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import { isMemberComplete } from "@/utils/group/memberHelpers";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  /** Members whose preferences are being collected. One dot each. */
  members: { type: Array, required: true },
  /** Zero-based index of the member currently being edited. */
  currentIndex: { type: Number, required: true },
  /** The member being edited, resolved by the parent. */
  currentMember: { type: Object, default: null },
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
const totalCount = computed(() => props.members.length);

const completedMembersCount = computed(() => props.members.filter(isMemberComplete).length);

const remainingMembersCount = computed(() => totalCount.value - completedMembersCount.value);

const progressLabel = computed(() => {
  const editing = props.currentMember?.name ? `, in modifica ${props.currentMember.name}` : "";
  return `Completati ${completedMembersCount.value} di ${totalCount.value}, ${remainingMembersCount.value} da compilare${editing}`;
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <!-- Dots on the start side, remaining count opposite. -->
  <div class="flex items-center justify-between gap-4">
    <div
      class="flex min-w-0 flex-1 flex-wrap items-center gap-1 py-1"
      role="progressbar"
      aria-valuemin="0"
      :aria-valuemax="totalCount"
      :aria-valuenow="completedMembersCount"
      :aria-label="progressLabel"
    >
      <span
        v-for="(member, index) in members"
        :key="member.id"
        class="size-1.5 shrink-0 rounded-full"
        :class="[
          isMemberComplete(member) ? 'bg-ink' : 'bg-gray-400',
          index === currentIndex && 'ring-1 ring-gray-400 ring-offset-1 ring-offset-canvas',
        ]"
        aria-hidden="true"
      ></span>
    </div>

    <p class="shrink-0 font-mono text-xs text-muted tabular-nums" aria-hidden="true">
      {{ remainingMembersCount }} da completare
    </p>
  </div>
</template>
