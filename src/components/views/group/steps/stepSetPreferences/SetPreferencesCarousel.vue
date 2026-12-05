<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, useTemplateRef, watch } from "vue";

import { isMemberComplete } from "@/utils/group/memberHelpers";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  /** Group members in carousel order. */
  members: { type: Array, required: true },
  /** Optional member ID to open from the report. Unknown IDs leave the selection unchanged. */
  targetMemberId: { type: String, default: null },
  /** The member at `currentIndex`, resolved by the parent. */
  currentMember: { type: Object, default: null },
});

// --- Model --------------
const currentIndex = defineModel("currentIndex", { type: Number, required: true });

// --- Emits --------------
const emit = defineEmits(["member-navigated"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------
const previousButton = useTemplateRef("previousButton");
const nextButton = useTemplateRef("nextButton");

// --- State --------------

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
// Back only requires the previous member to be complete; forward requires the current one.
const canGoPrevious = computed(
  () => currentIndex.value > 0 && isMemberComplete(props.members[currentIndex.value - 1]),
);
const canGoNext = computed(
  () => currentIndex.value < props.members.length - 1 && isMemberComplete(props.currentMember),
);

// --- Watchers -----------
// The report can open a specific member directly, without navigating through the roster.
watch(
  () => props.targetMemberId,
  (memberId) => {
    const index = props.members.findIndex((member) => member.id === memberId);
    if (index !== -1) currentIndex.value = index;
  },
  { immediate: true },
);

// --- Lifecycle ----------

// --- Methods ------------
function move(offset) {
  currentIndex.value += offset;
  emit("member-navigated");
}

// --- Expose -------------
defineExpose({ previousButton, nextButton });
</script>

<template>
  <div class="flex items-center justify-between gap-4 rounded-lg border border-line p-4">
    <button
      ref="previousButton"
      type="button"
      class="btn btn-outline"
      :disabled="!canGoPrevious"
      aria-label="Membro precedente"
      @click="move(-1)"
    >
      &#8249;
    </button>

    <div class="min-w-0 flex-1 text-center">
      <p class="eyebrow">
        Membro {{ currentMember?.id }} ({{ currentIndex + 1 }} di {{ members.length }})
      </p>
      <p class="mt-1 truncate font-display text-lg font-bold text-ink">
        {{ currentMember?.name }}
      </p>
    </div>

    <button
      ref="nextButton"
      type="button"
      class="btn btn-outline"
      :disabled="!canGoNext"
      aria-label="Membro successivo"
      @click="move(1)"
    >
      &#8250;
    </button>
  </div>
</template>
