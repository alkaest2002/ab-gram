<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import {
  computed,
  ref,
  watch,
  onActivated,
  onDeactivated,
  onMounted,
  onBeforeUnmount,
  useTemplateRef,
} from "vue";

import { storeToRefs } from "pinia";

import { useGroupStore } from "@/stores/group";

import StepHeader from "@/components/views/group/common/StepHeader.vue";
import StepsNavigation from "@/components/views/group/common/stepsNavigation.vue";
import SetPreferencesCarousel from "@/components/views/group/steps/stepSetPreferences/SetPreferencesCarousel.vue";
import SetPreferencesColumn from "@/components/views/group/steps/stepSetPreferences/SetPreferencesColumn.vue";
import SetPreferencesProgress from "@/components/views/group/steps/stepSetPreferences/SetPreferencesProgress.vue";

import { useGroupNavigation } from "@/composables/groups/useGroupNavigation";

import { isMemberComplete } from "@/utils/group/memberHelpers";

// --- Props --------------
const props = defineProps({
  // Member to open when arriving from the report. Unknown ids are ignored.
  targetMemberId: { type: String, default: null },
});

// --- Emits --------------
const emit = defineEmits(["group-go-to-step", "group-restart-app"]);

// --- Routers ------------

// --- Stores -------------
const groupStore = useGroupStore();
const { members, membersCount, membersStatus } = storeToRefs(groupStore);
const { updateMember } = groupStore;

// --- State --------------
const likesColumnRef = useTemplateRef("likes");
const dislikesColumnRef = useTemplateRef("dislikes");

// The member whose preferences are being collected. Preferences live directly
// on each member in the store, so there is nothing to save or reload on move.
const currentIndex = ref(0);

// --- Composables --------
const { goToStep, restart } = useGroupNavigation(emit);

// --- Computed -----------
const currentMember = computed(() => members.value[currentIndex.value] ?? null);

const currentLikes = writableMemberField("likes", []);
const currentDislikes = writableMemberField("dislikes", []);
const currentNoLikes = writableMemberField("noLikes", false);
const currentNoDislikes = writableMemberField("noDislikes", false);

const isComplete = computed(() => isMemberComplete(currentMember.value));

const canGoNext = computed(() => membersStatus.value === "completed");

const carouselCanGoPreviousMember = computed(() => isComplete.value && currentIndex.value > 0);

const carouselCanGoNextMember = computed(
  () => isComplete.value && currentIndex.value < members.value.length - 1,
);

// --- Watchers -----------
// When arriving from the report summary, `targetMemberId` identifies the member
// to edit. Point the carousel at it; ids that match no member are ignored.
watch(
  () => props.targetMemberId,
  (memberId) => {
    const index = members.value.findIndex((member) => member.id === memberId);
    if (index !== -1) currentIndex.value = index;
  },
  { immediate: true },
);

// --- Lifecycle ----------
// Keyboard shortcuts live on `window` and must only be active while this step
// is shown. The component is kept alive, so bind on activation and unbind on
// deactivation/unmount to avoid leaking the listener onto other steps.
onMounted(() => focusLikesSearch());
onActivated(() => {
  window.addEventListener("keydown", handleWindowKeydown);
  focusLikesSearch();
});
onDeactivated(() => window.removeEventListener("keydown", handleWindowKeydown));
onBeforeUnmount(() => window.removeEventListener("keydown", handleWindowKeydown));

// --- Methods ------------
// Two-way binding to a field on the current member, falling back to an empty
// value while there is no member to edit.
function writableMemberField(field, fallback) {
  return computed({
    get: () => currentMember.value?.[field] ?? fallback,
    set: (value) => {
      if (!currentMember.value) return;
      updateMember({
        memberId: currentMember.value.id,
        key: field,
        value,
      });
    },
  });
}

function carouselGoPreviousMember() {
  if (carouselCanGoPreviousMember.value) {
    currentIndex.value--;
    focusLikesSearch();
  }
}

function carouselGoNextMember() {
  if (carouselCanGoNextMember.value) {
    currentIndex.value++;
    focusLikesSearch();
  }
}

// Arrow keys move through a matrix, not a flat cycle. Columns are likes and
// dislikes; rows are the "not expressed" card, the search field, then one row
// per member in that list. Up/down stay in the column, left/right cross to the
// same row of the other column (or the nearest row that exists there). Focus
// starts on the likes search. A missing card is a hole and is skipped. Enter on
// a card toggles its checkbox. Tab moves the carousel to the next member,
// Shift+Tab to the previous one.
const INITIAL_ROW = 1;
const INITIAL_COLUMN = 0;

function preferenceMatrix() {
  const likes = likesColumnRef.value?.cells() ?? [];
  const dislikes = dislikesColumnRef.value?.cells() ?? [];
  const rowCount = Math.max(likes.length, dislikes.length);
  return Array.from({ length: rowCount }, (_, row) => [likes[row] ?? null, dislikes[row] ?? null]);
}

function focusedMatrixPosition(matrix) {
  for (let row = 0; row < matrix.length; row++) {
    for (let column = 0; column < matrix[row].length; column++) {
      if (matrix[row][column]?.isFocused?.()) return { row, column };
    }
  }
  return null;
}

function isAvailable(cell) {
  return !!cell?.available;
}

function focusLikesSearch() {
  likesColumnRef.value?.input.focus();
}

function movePreferenceFocus(direction) {
  const matrix = preferenceMatrix();
  if (matrix.length === 0) return;

  const current = focusedMatrixPosition(matrix) ?? { row: INITIAL_ROW, column: INITIAL_COLUMN };
  const delta = {
    ArrowUp: [-1, 0],
    ArrowDown: [1, 0],
    ArrowLeft: [0, -1],
    ArrowRight: [0, 1],
  }[direction];
  if (!delta) return;

  const [dRow, dColumn] = delta;
  let row = current.row + dRow;
  const column = current.column + dColumn;

  // Crossing columns: land on that row, or the nearest row above it that the
  // other column actually has (its list may be shorter).
  if (dColumn !== 0) {
    if (column < 0 || column > 1) return;
    if (row >= matrix.length) row = matrix.length - 1;
    while (row >= 0 && !isAvailable(matrix[row][column])) row--;
    matrix[row]?.[column]?.focus();
    return;
  }

  while (row >= 0 && row < matrix.length) {
    if (isAvailable(matrix[row][column])) {
      matrix[row][column].focus();
      return;
    }
    row += dRow;
  }
}

function handleWindowKeydown(event) {
  switch (event.key) {
    case "Tab": {
      event.preventDefault();
      if (event.shiftKey) carouselGoPreviousMember();
      else carouselGoNextMember();
      break;
    }
    case "ArrowUp":
    case "ArrowDown":
    case "ArrowLeft":
    case "ArrowRight": {
      if (event.altKey || event.ctrlKey || event.metaKey) break;
      event.preventDefault();
      movePreferenceFocus(event.key);
      break;
    }
  }
}
</script>

<template>
  <section class="card space-y-6">
    <StepHeader>
      <template #eyebrow>Passaggio 3 di 4</template>
      <template #title>Indica le scelte e i rifiuti</template>
      Indica le scelte e i rifiuti di ciascun membro del gruppo, usa il carosello per navigare tra i
      membri.
    </StepHeader>

    <div class="h-px w-full bg-line" aria-hidden="true"></div>

    <div class="space-y-3">
      <p v-if="membersCount === 0" class="text-sm text-muted">Nessun membro caricato.</p>

      <template v-else>
        <!-- Carousel: select the subject, one member at a time. -->
        <div class="mt-6">
          <p class="eyebrow">CAROSELLO</p>
        </div>

        <SetPreferencesCarousel
          :current-member="currentMember"
          :current-index="currentIndex"
          :members-count="members.length"
          :can-go-previous="carouselCanGoPreviousMember"
          :can-go-next="carouselCanGoNextMember"
          class="mb-9"
          @carousel-previous="carouselGoPreviousMember"
          @carousel-next="carouselGoNextMember"
        />

        <!-- Each column pairs the count, the "not expressed" card, and the
             search. The card is hidden for a one-member group. -->
        <div class="grid gap-6 md:grid-cols-2">
          <SetPreferencesColumn
            ref="likes"
            preference-type="likes"
            v-model="currentLikes"
            v-model:no-preferences="currentNoLikes"
            :members="members"
            :member-name="currentMember?.name"
            :show-no-preferences="membersCount > 1"
            :self-id="currentMember?.id"
            :opposing-ids="currentDislikes"
          />
          <SetPreferencesColumn
            ref="dislikes"
            preference-type="dislikes"
            v-model="currentDislikes"
            v-model:no-preferences="currentNoDislikes"
            :members="members"
            :member-name="currentMember?.name"
            :show-no-preferences="membersCount > 1"
            :self-id="currentMember?.id"
            :opposing-ids="currentLikes"
          />
        </div>

        <SetPreferencesCarousel
          v-show="membersCount > 8"
          :current-member="currentMember"
          :current-index="currentIndex"
          :members-count="members.length"
          :can-go-previous="carouselCanGoPreviousMember"
          :can-go-next="carouselCanGoNextMember"
          class="mt-9"
          @carousel-previous="carouselGoPreviousMember"
          @carousel-next="carouselGoNextMember"
        />

        <!-- Progress: percentage of members whose data has been collected. -->
        <SetPreferencesProgress :members="members" :current-index="currentIndex" class="mt-6" />
      </template>
    </div>
  </section>

  <StepsNavigation
    :enable-previous="true"
    :enable-next="canGoNext"
    :enable-restart="true"
    :enable-archive="true"
    @group-navigation-previous="goToStep('manageMembers')"
    @group-navigation-next="goToStep('summarizeData')"
    @group-navigation-restart="restart"
  />
</template>
