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

// Arrow keys move through a fixed 2×2 grid, not the member lists:
//   [no-likes card,    no-dislikes card]
//   [likes search,     dislikes search]
// Up/down stay in the column, left/right cross to the same row. A hidden card
// is a hole and is skipped. Enter on a card toggles its checkbox. Tab moves the
// carousel to the next member, Shift+Tab to the previous one.
const preferenceGrid = computed(() => {
  const likes = likesColumnRef.value;
  const dislikes = dislikesColumnRef.value;
  return [
    [likes?.none, dislikes?.none],
    [likes?.input, dislikes?.input],
  ];
});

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

function focusLikesSearch() {
  likesColumnRef.value?.input.focus();
}

function movePreferenceFocus(direction) {
  const grid = preferenceGrid.value;
  // Nothing focused yet: start from the likes search, row 1 column 0.
  let row = 1;
  let column = 0;
  grid.forEach((cells, rowIndex) => {
    const columnIndex = cells.findIndex((cell) => cell?.isFocused?.());
    if (columnIndex !== -1) {
      row = rowIndex;
      column = columnIndex;
    }
  });

  // One step: up/down change the row, left/right the column.
  const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
  const [dRow, dColumn] = step[direction];
  row += dRow;
  column += dColumn;

  // A hidden "not expressed" card is skipped, so up/down lands on the search.
  // Off the grid (past a corner) `grid[row]` is missing and focus stays put.
  if (grid[row]?.[column] && !grid[row][column].available) row += dRow;
  grid[row]?.[column]?.focus();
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
