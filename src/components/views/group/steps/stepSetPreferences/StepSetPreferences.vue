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
import SetPreferencesSelect from "@/components/views/group/steps/stepSetPreferences/SetPreferencesSelect.vue";
import SetPreferencesProgress from "@/components/views/group/steps/stepSetPreferences/SetPreferencesProgress.vue";
import SetPreferencesNoPreferences from "@/components/views/group/steps/stepSetPreferences/SetPreferencesNoPreferences.vue";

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
const noLikesRef = useTemplateRef("noLikes");
const noDislikesRef = useTemplateRef("noDislikes");
const likesRef = useTemplateRef("likes");
const dislikesRef = useTemplateRef("dislikes");

// The member whose preferences are being collected. Preferences live directly
// on each member in the store, so there is nothing to save or reload on move.
const currentIndex = ref(0);

// --- Composables --------
const { goToStep, restart } = useGroupNavigation(emit);

// --- Computed -----------
const currentMember = computed(() => members.value[currentIndex.value] ?? null);

// Likes/dislikes and their "not expressed" flags are mutually exclusive: picking
// at least one member clears the flag, ticking the flag clears the list.
const currentLikes = writableMemberField("likes", [], (value) => {
  if (value.length > 0) currentNoLikes.value = false;
});
const currentDislikes = writableMemberField("dislikes", [], (value) => {
  if (value.length > 0) currentNoDislikes.value = false;
});
const currentNoLikes = writableMemberField("noLikes", false, (value) => {
  if (value) currentLikes.value = [];
});
const currentNoDislikes = writableMemberField("noDislikes", false, (value) => {
  if (value) currentDislikes.value = [];
});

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
onMounted(() => focusPreferenceAt(INITIAL_FOCUS_INDEX));
onActivated(() => {
  window.addEventListener("keydown", handleWindowKeydown);
  focusPreferenceAt(INITIAL_FOCUS_INDEX);
});
onDeactivated(() => window.removeEventListener("keydown", handleWindowKeydown));
onBeforeUnmount(() => window.removeEventListener("keydown", handleWindowKeydown));

// --- Methods ------------
// Two-way binding to a field on the current member, falling back to an empty
// value while there is no member to edit. `onSet`, if given, runs after the
// store has been updated.
function writableMemberField(field, fallback, onSet) {
  return computed({
    get: () => currentMember.value?.[field] ?? fallback,
    set: (value) => {
      if (!currentMember.value) return;
      updateMember({
        memberId: currentMember.value.id,
        key: field,
        value,
      });
      onSet?.(value);
    },
  });
}

function carouselGoPreviousMember() {
  if (carouselCanGoPreviousMember.value) {
    currentIndex.value--;
    focusPreferenceAt(INITIAL_FOCUS_INDEX);
  }
}

function carouselGoNextMember() {
  if (carouselCanGoNextMember.value) {
    currentIndex.value++;
    focusPreferenceAt(INITIAL_FOCUS_INDEX);
  }
}

// Tab order is fixed by index, not by layout:
//   0 no-likes card, 1 likes search, 2 dislikes search, 3 no-dislikes card.
// Focus starts at 1. Tab steps forward, Shift+Tab steps backward, wrapping
// around. Cards are skipped for a one-member group, where they are hidden.
// Enter on a card toggles its checkbox. Left/right arrows move the carousel.
const INITIAL_FOCUS_INDEX = 1;

function preferenceFields() {
  return [noLikesRef.value, likesRef.value, dislikesRef.value, noDislikesRef.value];
}

function isPreferenceFocusable(index) {
  const field = preferenceFields()[index];
  if (!field) return false;
  if ((index === 0 || index === 3) && membersCount.value <= 1) return false;
  return true;
}

function focusPreferenceAt(index) {
  if (!isPreferenceFocusable(index)) return;
  preferenceFields()[index]?.focus();
}

function cyclePreferenceFocus(step) {
  const fields = preferenceFields();
  const focusedIndex = fields.findIndex((field) => field?.isFocused?.());
  const start = focusedIndex === -1 ? INITIAL_FOCUS_INDEX : focusedIndex;

  for (let offset = 1; offset <= fields.length; offset++) {
    const nextIndex = (((start + step * offset) % fields.length) + fields.length) % fields.length;
    if (isPreferenceFocusable(nextIndex)) {
      fields[nextIndex].focus();
      return;
    }
  }
}

function handleWindowKeydown(event) {
  switch (event.key) {
    case "Tab": {
      event.preventDefault();
      cyclePreferenceFocus(event.shiftKey ? -1 : 1);
      break;
    }
    case "ArrowLeft":
      event.preventDefault();
      carouselGoPreviousMember();
      break;
    case "ArrowRight":
      event.preventDefault();
      carouselGoNextMember();
      break;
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

        <!-- Declared "not answered" states: unlock the carousel when the
                     member has no likes/dislikes to record. -->
        <div class="grid gap-6 md:grid-cols-2" v-show="membersCount > 1">
          <SetPreferencesNoPreferences ref="noLikes" v-model="currentNoLikes" tone="likes">
            <template #description> Spunta questa casella di controllo se:</template>
            <template #checkboxLabel>
              <span class="font-semibold text-muted">{{ currentMember?.name }}</span> non ha
              espresso scelte.
            </template>
          </SetPreferencesNoPreferences>
          <SetPreferencesNoPreferences ref="noDislikes" v-model="currentNoDislikes" tone="dislikes">
            <template #description> Spunta questa casella di controllo: </template>
            <template #checkboxLabel
              ><span class="font-semibold text-muted">{{ currentMember?.name }}</span> non ha
              espresso rifiuti.
            </template>
          </SetPreferencesNoPreferences>
        </div>

        <!-- The subject's likes and dislikes. -->
        <div class="grid gap-6 md:grid-cols-2">
          <!-- Likes -->
          <SetPreferencesSelect
            ref="likes"
            label="Scelte"
            preference-type="likes"
            v-model="currentLikes"
            :members="members"
            :no-preferences="currentNoLikes"
            :self-id="currentMember?.id"
            :opposing-ids="currentDislikes"
          />

          <!-- Dislikes-->
          <SetPreferencesSelect
            ref="dislikes"
            label="Rifiuti"
            preference-type="dislikes"
            v-model="currentDislikes"
            :members="members"
            :no-preferences="currentNoDislikes"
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
