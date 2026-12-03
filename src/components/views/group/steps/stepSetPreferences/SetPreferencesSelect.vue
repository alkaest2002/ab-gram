<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, toRef, useId, useTemplateRef } from "vue";

import WarningIcon from "@/components/ui/icons/WarningIcon.vue";

import { useGroupSearchMembers } from "@/composables/groups/useGroupSearchMembers";
import { useGroupPreferencesSelection } from "@/composables/groups/useGroupSelectPreferences";

// --- Props --------------
const props = defineProps({
  /** Human-readable heading shown above the search box. */
  label: { type: String, required: true },

  /**
   * Which preference this control edits. Drives the checkbox tone ("likes"
   * reads blue, "dislikes" reads red), the empty-state label, and the
   * accessibility labels.
   */
  preferenceType: {
    type: String,
    required: true,
    validator: (value) => ["likes", "dislikes"].includes(value),
  },

  /**
   * Member ids currently selected for this preference type. Bound with
   * `v-model`: read here, written back through `update:modelValue`.
   */
  modelValue: { type: Array, default: () => [] },

  /** Members the user can pick from. The subject (`selfId`) is excluded. */
  members: { type: Array, default: () => [] },

  /**
   * Whether the subject declared they expressed no preference of this type.
   * When true, the count label reads as "none" instead of the selection count.
   */
  noPreferences: {
    type: Boolean,
    required: true,
  },

  /**
   * Id of the member these preferences belong to. That member is hidden from
   * the list, since a member cannot like or dislike themselves.
   */
  selfId: { type: String, required: true },

  /**
   * Member ids selected in the opposite preference type. They stay selectable:
   * a member may be both liked and disliked. One that appears in both lists is
   * highlighted as a conflict.
   */
  opposingIds: { type: Array, default: () => [] },
});

// --- Emits --------------
const emit = defineEmits(["update:modelValue"]);

// --- Routers ------------

// --- Stores -------------

// --- State --------------

// Ref to input field
const inputEl = useTemplateRef("input");
const searchName = useId();
const memberListId = useId();

// --- Computed -----------
// Members that can actually be chosen: everyone except the subject themselves.
// Declared before the search composable, which reads the list during setup.
const selectableMembers = computed(() =>
  props.members.filter((member) => member.id !== props.selfId),
);

// --- Composables --------
// Search state and the ranked result list, shared via the search composable.
const { query, filteredMembers } = useGroupSearchMembers(selectableMembers);

// Selection state: v-model reads `modelValue` and writes back through
// `update:modelValue`, so the parent stays the single source of truth.
const modelValue = toRef(props, "modelValue");
const { selectedIds, toggle, toggleFiltered } = useGroupPreferencesSelection({
  query,
  filteredMembers,
  modelValue,
  emit,
});

// Optimize: use a Set for faster lookups.
const selected = computed(() => new Set(selectedIds.value));
const opposing = computed(() => new Set(props.opposingIds));

const hasMembers = computed(() => props.members.length > 0);
const hasSelectableMembers = computed(() => selectableMembers.value.length > 0);

const selectedCountLabel = computed(() => {
  const count = selectedIds.value.length;
  return props.preferenceType === "likes"
    ? props.noPreferences
      ? "Nessena scelta"
      : count === 1
        ? "1 selezionato"
        : `${count} selezionati`
    : props.noPreferences
      ? "Nessun rifiuto"
      : count === 1
        ? "1 selezionato"
        : `${count} selezionati`;
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function onSearchArrow(event) {
  if (event.isComposing || event.currentTarget.value !== "") {
    event.stopPropagation();
  }
}

function onSearchEnter(event) {
  // Let the IME confirm the text without selecting a member. Ctrl+Enter is the
  // parent's shortcut for the matching "not expressed" checkbox.
  if (event.isComposing || event.ctrlKey) return;

  event.preventDefault();
  toggleFiltered();
}

function isChecked(member) {
  return selected.value.has(member.id);
}

// A member selected in both preferences: still allowed, but flagged so the
// user can see the overlap at a glance.
function isConflicting(member) {
  return selected.value.has(member.id) && opposing.value.has(member.id);
}

function clearQuery() {
  query.value = "";
}

function focus() {
  inputEl.value?.focus();
}

function isFocused() {
  return document.activeElement === inputEl.value;
}

defineExpose({ focus, isFocused });
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-baseline justify-between gap-3">
      <p class="eyebrow">{{ label }}</p>
      <p class="font-mono text-xs text-muted">{{ selectedCountLabel }}</p>
    </div>

    <input
      ref="input"
      v-model="query"
      type="text"
      :name="searchName"
      autocomplete="off"
      class="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink transition-colors outline-none focus:border-accent"
      placeholder="Cerca un nome…"
      :aria-label="`Cerca tra i membri per ${label}`"
      :aria-controls="memberListId"
      @keydown.left="onSearchArrow"
      @keydown.right="onSearchArrow"
      @keydown.enter="onSearchEnter"
      @keydown.esc="clearQuery"
    />

    <p v-if="!hasMembers" class="text-sm text-muted">Nessuna persona caricata.</p>

    <ul
      v-else-if="filteredMembers.length > 0"
      :id="memberListId"
      class="list-none divide-y divide-line rounded-lg border border-line"
    >
      <li v-for="member in filteredMembers" :key="member.id">
        <label
          class="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm transition-colors hover:bg-ink/5"
        >
          <input
            type="checkbox"
            :name="`${preferenceType}-${member.id}`"
            class="size-4 shrink-0"
            :class="preferenceType === 'likes' ? 'accent-accent' : 'accent-reject'"
            :checked="isChecked(member)"
            :aria-label="`${preferenceType === 'likes' ? 'Mi piace' : 'Non mi piace'} ${member.name}`"
            @change="toggle(member)"
          />
          <span class="truncate text-ink">{{ member.name }}</span>
          <span
            v-if="isConflicting(member)"
            class="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-mono text-micro font-medium text-muted"
            title="Selezionato sia tra le scelte che tra i rifiuti"
          >
            <WarningIcon size="size-4" :stroke-width="2" />
          </span>
        </label>
      </li>
    </ul>

    <p v-else-if="!hasSelectableMembers" class="text-sm text-muted">
      Nessun membro del gruppo da selezionare.
    </p>

    <p v-else class="text-sm text-muted">Nessun membro del gruppo corrisponde alla ricerca.</p>
  </div>
</template>
