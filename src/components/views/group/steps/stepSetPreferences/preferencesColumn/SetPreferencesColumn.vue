<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, useTemplateRef } from "vue";

import SetPreferencesCount from "@/components/views/group/steps/stepSetPreferences/preferencesColumn/SetPreferencesCount.vue";
import SetPreferencesNoPreferences from "@/components/views/group/steps/stepSetPreferences/preferencesColumn/SetPreferencesNoPreferences.vue";
import SetPreferencesSelect from "@/components/views/group/steps/stepSetPreferences/preferencesColumn/SetPreferencesSelect.vue";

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
  /** Member ids currently selected. Bound with `v-model:selected-ids`. */
  selectedIds: { type: Array, default: () => [] },
  /**
   * Whether the subject declared no preference of this type. Bound with
   * `v-model:no-preferences`.
   */
  noPreferences: { type: Boolean, default: false },
  /** Members the user can pick from. The subject (`selfId`) is excluded. */
  members: { type: Array, default: () => [] },
  /** Display name of the subject, used in the "not expressed" checkbox. */
  memberName: { type: String, default: "" },
  /** Id of the member these preferences belong to. */
  selfId: { type: String, required: true },
  /** Member ids selected in the opposite preference type. */
  opposingIds: { type: Array, default: () => [] },
});

// --- Emits --------------
const emit = defineEmits(["update:selectedIds", "update:noPreferences"]);

// --- Routers ------------

// --- Stores -------------

// --- State --------------
// Named so they don't collide with the `none` / `input` objects exposed below.
const noPreferencesRef = useTemplateRef("noPreferencesCard");
const searchInputRef = useTemplateRef("searchInput");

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
  get: () => props.selectedIds,
  set: (value) => {
    emit("update:selectedIds", value);
    if (value.length > 0 && props.noPreferences) emit("update:noPreferences", false);
  },
});

const declaredNone = computed({
  get: () => props.noPreferences,
  set: (value) => {
    emit("update:noPreferences", value);
    if (value && props.selectedIds.length > 0) emit("update:selectedIds", []);
  },
});

// Arrow-matrix targets.
const none = {
  focus: () => noPreferencesRef.value?.focus(),
  isFocused: () => !!noPreferencesRef.value?.isFocused(),
};

const input = {
  focus: () => searchInputRef.value?.focus(),
  isFocused: () => !!searchInputRef.value?.isFocused(),
};

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
defineExpose({ none, input });
</script>

<template>
  <div class="flex flex-col gap-3">
    <SetPreferencesCount
      :label="label"
      :preference-type="preferenceType"
      :count="selectedIds.length"
      :none="noPreferences"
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
