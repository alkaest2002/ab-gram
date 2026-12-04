<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  toRef,
  useId,
  useTemplateRef,
  watch,
} from "vue";

import FilterIcon from "@/components/ui/icons/FilterIcon.vue";
import WarningIcon from "@/components/ui/icons/WarningIcon.vue";

import { useGroupSearchMembers } from "@/composables/groups/useGroupSearchMembers";
import { useGroupPreferencesSelection } from "@/composables/groups/useGroupSelectPreferences";

// --- Props --------------
const props = defineProps({
  /** Heading used in the search field's accessibility label. */
  label: { type: String, required: true },
  /**
   * Which preference this control edits. Drives the checkbox tone ("likes"
   * reads blue, "dislikes" reads red) and the accessibility labels.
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

// When on, the list (and anything typed into the search) is limited to ids
// that are already checked.
const showSelectedOnly = ref(false);

// --- Computed -----------
// Members that can actually be chosen: everyone except the subject themselves.
const selectableMembers = computed(() =>
  props.members.filter((member) => member.id !== props.selfId),
);

// Roster that search and Enter narrow. The whole selectable list, until the
// filter icon shrinks it to the ids already checked. Order stays the roster
// order, not the order the boxes were ticked.
const filterablePool = computed(() => {
  if (!showSelectedOnly.value) return selectableMembers.value;
  const checked = new Set(props.modelValue);
  return selectableMembers.value.filter((member) => checked.has(member.id));
});

// --- Composables --------
// Search state and the ranked result list, shared via the search composable.
const { query, filteredMembers } = useGroupSearchMembers(filterablePool);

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

// --- Watchers -----------
// The two columns stay mounted while the carousel changes subject. Drop the
// selected-only view so the next member does not open on an empty pool.
watch(
  () => props.selfId,
  () => {
    showSelectedOnly.value = false;
  },
);

// --- Lifecycle ----------
// Registered after Vue's own listener, so this runs once v-model has already
// read the field.
onMounted(() => inputEl.value?.addEventListener("compositionend", onCompositionEnd));
onBeforeUnmount(() => inputEl.value?.removeEventListener("compositionend", onCompositionEnd));

// --- Methods ------------

// When in composition mode, the arrow keys should not abandon the composition.
function onSearchArrow(event) {
  if (event.isComposing || event.currentTarget.value !== "") {
    event.stopPropagation();
  }
}

// Toggles the first filtered member when the user presses Enter.
function onSearchEnter(event) {
  // Let the IME confirm the text without selecting a member. `229` is the
  // key code browsers report while a composition (the Mac accent menu included)
  // is still being confirmed.
  if (event.isComposing || event.keyCode === 229) return;

  event.preventDefault();
  toggleFiltered();
}

// macOS commits an accented letter after `compositionend` listeners return.
// Vue's v-model reads the field during that event, so it keeps the letter from
// before the accent (`e`, not `è`) and then writes it back. Hold Vue's
// `composing` flag until the committed value can be read.
function onCompositionEnd(event) {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;

  input.composing = true;
  setTimeout(() => {
    input.composing = false;
    query.value = input.value;
  });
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

function toggleSelectedOnly() {
  showSelectedOnly.value = !showSelectedOnly.value;
  focus();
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
    <div class="relative">
      <input
        ref="input"
        v-model="query"
        type="text"
        :name="searchName"
        autocomplete="off"
        class="w-full rounded-lg border border-line bg-canvas px-3 py-2 pr-10 text-sm text-ink transition-colors outline-none focus:border-accent"
        placeholder="Cerca un nome…"
        :aria-label="`Cerca tra i membri per ${label}`"
        :aria-controls="memberListId"
        @keydown.left="onSearchArrow"
        @keydown.right="onSearchArrow"
        @keydown.enter="onSearchEnter"
        @keydown.esc="clearQuery"
      />
      <button
        type="button"
        tabindex="-1"
        class="absolute top-1/2 right-1 flex size-7 -translate-y-1/2 items-center justify-center rounded-md transition-colors"
        :class="
          showSelectedOnly ? 'bg-accent/10 text-accent' : 'text-muted hover:bg-ink/5 hover:text-ink'
        "
        :aria-pressed="showSelectedOnly"
        :aria-label="showSelectedOnly ? 'Mostra tutti i membri' : 'Mostra solo i selezionati'"
        :title="showSelectedOnly ? 'Mostra tutti i membri' : 'Mostra solo i selezionati'"
        @mousedown.prevent
        @click="toggleSelectedOnly"
      >
        <FilterIcon size="size-4" :stroke-width="1.5" />
      </button>
    </div>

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

    <p v-else-if="showSelectedOnly && filterablePool.length === 0" class="text-sm text-muted">
      Nessun membro selezionato.
    </p>

    <p v-else class="text-sm text-muted">Nessun membro del gruppo corrisponde alla ricerca.</p>
  </div>
</template>
