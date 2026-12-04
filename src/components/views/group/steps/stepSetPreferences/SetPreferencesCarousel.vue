<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import BaseClickButton from "@/components/ui/BaseClickButton.vue";

// --- Props --------------
defineProps({
  /** Member currently shown as the subject. */
  currentMember: { type: Object, default: null },
  /** Zero-based index of the current subject. */
  currentIndex: { type: Number, required: true },
  /** Total number of members in the carousel. */
  membersCount: { type: Number, required: true },
  /**
   * Whether the carousel may move to the previous completed member.
   * Independent of the current member being complete.
   */
  canGoPrevious: { type: Boolean, default: false },
  /** Whether the carousel may move to the next member. Requires the current member to be complete. */
  canGoNext: { type: Boolean, default: false },
});

// --- Emits --------------
defineEmits(["carousel-previous", "carousel-next"]);

// --- Routers ------------

// --- Stores -------------

// --- State --------------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
</script>

<template>
  <div class="flex items-center justify-between gap-4 rounded-lg border border-line p-4">
    <BaseClickButton
      button-variant="outline"
      :disabled="!canGoPrevious"
      aria-label="Membro precedente"
      @click="$emit('carousel-previous')"
    >
      &#8249;
    </BaseClickButton>

    <div class="min-w-0 flex-1 text-center">
      <p class="eyebrow">
        Membro {{ currentMember?.id }} ({{ currentIndex + 1 }} di {{ membersCount }})
      </p>
      <p class="mt-1 truncate font-display text-lg font-bold text-ink">
        {{ currentMember?.name }}
      </p>
    </div>

    <BaseClickButton
      button-variant="outline"
      :disabled="!canGoNext"
      aria-label="Membro successivo"
      @click="$emit('carousel-next')"
    >
      &#8250;
    </BaseClickButton>
  </div>
</template>
