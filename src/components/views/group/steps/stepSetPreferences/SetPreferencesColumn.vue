<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, useTemplateRef } from "vue";

import SetPreferencesCount from "@/components/views/group/steps/stepSetPreferences/SetPreferencesCount.vue";
import SetPreferencesNoPreferences from "@/components/views/group/steps/stepSetPreferences/SetPreferencesNoPreferences.vue";
import SetPreferencesSelect from "@/components/views/group/steps/stepSetPreferences/SetPreferencesSelect.vue";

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
  /** Member ids currently selected. Bound with `v-model`. */
  modelValue: { type: Array, default: () => [] },
  /**
   * Whether the subject declared no preference of this type. Bound with
   * `v-model:no-preferences`.
   */
  noPreferences: { type: Boolean, default: false },
  /** Members the user can pick from. The subject (`selfId`) is excluded. */
  members: { type: Array, default: () => [] },
  /** Display name of the subject, used in the "not expressed" checkbox. */
  memberName: { type: String, default: "" },
  /** Hide the "not expressed" card for a one-member group. */
  showNoPreferences: { type: Boolean, default: false },
  /** Id of the member these preferences belong to. */
  selfId: { type: String, required: true },
  /** Member ids selected in the opposite preference type. */
  opposingIds: { type: Array, default: () => [] },
});

// --- Emits --------------
const emit = defineEmits(["update:modelValue", "update:noPreferences"]);

// --- Routers ------------

// --- Stores -------------

// --- State --------------
// Named so they don't collide with the `none` / `input` objects exposed below.
const noneRef = useTemplateRef("noneCard");
const inputRef = useTemplateRef("searchInput");

// --- Composables --------

// --- Computed -----------
const label = computed(() => (props.preferenceType === "likes" ? "Scelte" : "Rifiuti"));

const noneDescription = computed(() =>
  props.preferenceType === "likes"
    ? "Spunta questa casella di controllo se:"
    : "Spunta questa casella di controllo: ",
);

const noneCheckboxLabel = computed(() =>
  props.preferenceType === "likes" ? "non ha espresso scelte." : "non ha espresso rifiuti.",
);

// Selecting at least one member clears the "not expressed" flag, and ticking
// the flag clears the list. The parent stays the store; this only pairs the
// two writes.
const selectedIds = computed({
  get: () => props.modelValue,
  set: (value) => {
    emit("update:modelValue", value);
    if (value.length > 0 && props.noPreferences) emit("update:noPreferences", false);
  },
});

const declaredNone = computed({
  get: () => props.noPreferences,
  set: (value) => {
    emit("update:noPreferences", value);
    if (value && props.modelValue.length > 0) emit("update:modelValue", []);
  },
});

// Arrow-matrix targets. `none` is unavailable while the card is hidden.
const none = {
  focus: () => noneRef.value?.focus(),
  isFocused: () => !!noneRef.value?.isFocused(),
  get available() {
    return props.showNoPreferences && !!noneRef.value;
  },
};

const input = {
  focus: () => inputRef.value?.focus(),
  isFocused: () => !!inputRef.value?.isFocused(),
  get available() {
    return !!inputRef.value;
  },
};

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
// Column of the arrow matrix: the "not expressed" card, the search field,
// then one row per member shown in the list. A hidden card is a hole, so the
// other rows stay aligned with the opposite column.
function cells() {
  return [
    none.available ? none : null,
    input.available ? input : null,
    ...(inputRef.value?.memberCells() ?? []),
  ];
}

defineExpose({ none, input, cells });
</script>

<template>
  <div class="flex flex-col gap-3">
    <SetPreferencesCount
      :label="label"
      :preference-type="preferenceType"
      :count="modelValue.length"
      :none="noPreferences"
    />

    <SetPreferencesNoPreferences
      v-if="showNoPreferences"
      ref="noneCard"
      v-model="declaredNone"
      :tone="preferenceType"
    >
      <template #description>{{ noneDescription }}</template>
      <template #checkboxLabel>
        <span class="font-semibold text-muted">{{ memberName }}</span>
        {{ noneCheckboxLabel }}
      </template>
    </SetPreferencesNoPreferences>

    <SetPreferencesSelect
      ref="searchInput"
      :label="label"
      :preference-type="preferenceType"
      v-model="selectedIds"
      :members="members"
      :self-id="selfId"
      :opposing-ids="opposingIds"
      class="mt-6"
    />
  </div>
</template>
