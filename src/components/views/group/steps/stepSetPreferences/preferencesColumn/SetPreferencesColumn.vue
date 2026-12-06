<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, useTemplateRef } from "vue";

import SetPreferencesCount from "./SetPreferencesCount.vue";
import SetPreferencesNoPreferences from "./SetPreferencesNoPreferences.vue";
import SetPreferencesSelect from "./SetPreferencesSelect.vue";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  /**
   * Which preference this column edits. Drives labels, checkbox tone, and the
   * empty-state count.
   */
  preferenceType: {
    type: String,
    required: true,
    validator: (value) => ["likes", "dislikes"].includes(value),
  },
  /** Members the user can pick from. The subject (`selfId`) is excluded. */
  members: { type: Array, default: () => [] },
  /** Display name of the subject, used in the "not expressed" checkbox. */
  memberName: { type: String, default: "" },
  /** Id of the member these preferences belong to. */
  selfId: { type: String, required: true },
  /** Member ids selected in the opposite preference type. */
  opposingIds: { type: Array, default: () => [] },
});

// --- Model --------------
/** Member ids currently selected. Bound with `v-model:selected-ids`. */
const modelSelectedIds = defineModel("selectedIds", { type: Array, default: () => [] });
/**
 * Whether the subject declared no preference of this type. Bound with
 * `v-model:no-preferences`.
 */
const modelNoPreferences = defineModel("noPreferences", { type: Boolean, default: false });

// --- Emits --------------
const emit = defineEmits(["focus-other-column"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------
const noPreferencesRef = useTemplateRef("noPreferencesCard");
const searchInputRef = useTemplateRef("searchInput");

// --- State --------------

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
const label = computed(() => (props.preferenceType === "likes" ? "Scelte" : "Rifiuti"));

const noneCheckboxLabel = computed(() =>
  props.preferenceType === "likes" ? "non ha espresso scelte." : "non ha espresso rifiuti.",
);

// Selecting at least one member clears the "not expressed" flag, and ticking
// the flag clears the list. The parent stays the store; this only pairs the
// two writes.
const selectedMemberIds = computed({
  get: () => modelSelectedIds.value,
  set: (value) => {
    modelSelectedIds.value = value;
    if (value.length > 0 && modelNoPreferences.value) modelNoPreferences.value = false;
  },
});

const declaredNone = computed({
  get: () => modelNoPreferences.value,
  set: (value) => {
    modelNoPreferences.value = value;
    if (value && modelSelectedIds.value.length > 0) modelSelectedIds.value = [];
  },
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function focus(row = "input") {
  const target = row === "none" ? noPreferencesRef : searchInputRef;
  target.value?.focus();
}

function focusedRow(event) {
  if (
    event.isComposing ||
    event.keyCode === 229 ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  )
    return;
  if (noPreferencesRef.value?.isFocused()) return "none";
  if (searchInputRef.value?.isFocused()) return "input";
}

function handleVerticalArrow(event) {
  const row = focusedRow(event);
  if (!row) return;

  event.preventDefault();
  event.stopPropagation();
  if (event.key === "ArrowUp" && row === "input") focus("none");
  if (event.key === "ArrowDown" && row === "none") focus("input");
}

function handleHorizontalArrow(event) {
  const towardOtherColumn = props.preferenceType === "likes" ? "ArrowRight" : "ArrowLeft";
  if (event.key !== towardOtherColumn) return;
  const row = focusedRow(event);
  if (!row) return;

  event.preventDefault();
  emit("focus-other-column", row);
}

// --- Expose -------------
defineExpose({ focus });
</script>

<template>
  <div
    class="flex flex-col gap-3"
    @keydown.up.capture="handleVerticalArrow"
    @keydown.down.capture="handleVerticalArrow"
    @keydown.left="handleHorizontalArrow"
    @keydown.right="handleHorizontalArrow"
  >
    <SetPreferencesCount
      :label="label"
      :preference-type="preferenceType"
      :count="modelSelectedIds.length"
      :none="modelNoPreferences"
    />

    <SetPreferencesNoPreferences
      ref="noPreferencesCard"
      v-model="declaredNone"
      :tone="preferenceType"
    >
      <template #description>Spunta questa casella di controllo se:</template>
      <template #checkboxLabel>
        <span class="font-semibold text-muted">{{ memberName }}</span>
        {{ noneCheckboxLabel }}
      </template>
    </SetPreferencesNoPreferences>

    <SetPreferencesSelect
      ref="searchInput"
      :label="label"
      :preference-type="preferenceType"
      v-model="selectedMemberIds"
      :members="members"
      :self-id="selfId"
      :opposing-ids="opposingIds"
      class="mt-6"
    />
  </div>
</template>
