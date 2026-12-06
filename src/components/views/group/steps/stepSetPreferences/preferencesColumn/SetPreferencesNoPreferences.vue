<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { useId, useTemplateRef } from "vue";

// --- Constants ----------

// --- Props --------------
defineProps({
  /** Which preference this card relates to. Drives the checkbox tone. */
  tone: {
    type: String,
    required: true,
    validator: (value) => ["likes", "dislikes"].includes(value),
  },
});

// --- Model --------------
/** Whether the member has declared no preference. Bound with `v-model`. */
const modelChecked = defineModel({ type: Boolean, default: false });

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------
const cardEl = useTemplateRef("card");
const checkboxEl = useTemplateRef("checkbox");

// --- State --------------
const inputName = useId();

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
// The whole card is a cell of the arrow matrix, so the arrows accent its
// border rather than the checkbox. Enter (and Space, when the card itself is
// focused) toggles the checkbox inside.
function focus() {
  cardEl.value?.focus();
}

function isFocused() {
  const card = cardEl.value;
  return !!card && (document.activeElement === card || card.contains(document.activeElement));
}

function toggleChecked() {
  modelChecked.value = !modelChecked.value;
}

function onCardKeydown(event) {
  if (event.isComposing || (event.key !== "Enter" && event.key !== " ")) return;
  // Space on the checkbox is the native toggle; don't flip it twice.
  if (event.key === " " && event.target === checkboxEl.value) return;

  event.preventDefault();
  toggleChecked();
}

// --- Expose -------------
defineExpose({ focus, isFocused });
</script>

<template>
  <div
    ref="card"
    tabindex="-1"
    class="rounded-lg border border-line p-4 outline-none transition-colors focus:border-accent focus-within:border-accent"
    @keydown="onCardKeydown"
  >
    <p class="text-xs text-muted mb-3">
      <slot name="description" />
    </p>
    <label class="flex items-start gap-3">
      <input
        ref="checkbox"
        type="checkbox"
        :name="inputName"
        class="mt-0.5 size-4 shrink-0 outline-none"
        :class="tone === 'likes' ? 'accent-accent' : 'accent-reject'"
        v-model="modelChecked"
      />
      <span class="text-sm text-ink">
        <slot name="checkboxLabel" />
      </span>
    </label>
  </div>
</template>
