<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import {
  computed,
  ref,
  onActivated,
  onDeactivated,
  onMounted,
  onBeforeUnmount,
  useTemplateRef,
} from "vue";

import { storeToRefs } from "pinia";

import { useGroupStore } from "@/stores/group";

import StepHeader from "@/components/views/group/common/StepHeader.vue";
import StepsNavigation from "@/components/views/group/common/StepsNavigation.vue";
import SetPreferencesCarousel from "./SetPreferencesCarousel.vue";
import SetPreferencesColumn from "./preferencesColumn/SetPreferencesColumn.vue";
import SetPreferencesProgress from "./SetPreferencesProgress.vue";

import { useGroupNavigation } from "@/composables/groups/useGroupNavigation";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // Member to open when arriving from the report. Unknown ids are ignored.
  targetMemberId: { type: String, default: null },
});

// --- Model --------------

// --- Emits --------------
const emit = defineEmits(["group-go-to-step", "group-restart-app"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------
const groupStore = useGroupStore();
const { members, membersCount, membersStatus } = storeToRefs(groupStore);
const { updateMember } = groupStore;

// --- TemplateRefs -------
const likesColumnRef = useTemplateRef("likes");
const dislikesColumnRef = useTemplateRef("dislikes");
const carouselRef = useTemplateRef("carousel");

// --- State --------------
// The member whose preferences are being collected. Preferences live directly
// on each member in the store, so there is nothing to save or reload on move.
const currentIndex = ref(0);

// --- Injections ---------

// --- Composables --------
const { goToStep, restartApp } = useGroupNavigation(emit);

// --- Computed -----------
const currentMember = computed(() => members.value[currentIndex.value] ?? null);

const currentLikes = writableMemberField("likes", []);
const currentDislikes = writableMemberField("dislikes", []);
const currentNoLikes = writableMemberField("noLikes", false);
const currentNoDislikes = writableMemberField("noDislikes", false);

const canGoNext = computed(() => membersStatus.value === "completed");

// --- Watchers -----------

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

function focusLikesSearch() {
  likesColumnRef.value?.focus();
}

function handleWindowKeydown(event) {
  if (event.key !== "Tab") return;

  event.preventDefault();
  const button = event.shiftKey ? carouselRef.value?.previousButton : carouselRef.value?.nextButton;
  button?.click();
}

// --- Expose -------------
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
      <!-- Carousel: select the subject, one member at a time. -->
      <div class="mt-6">
        <p class="eyebrow">CAROSELLO</p>
      </div>

      <SetPreferencesCarousel
        ref="carousel"
        v-model:current-index="currentIndex"
        :members="members"
        :target-member-id="props.targetMemberId"
        :current-member="currentMember"
        class="mb-9"
        @member-navigated="focusLikesSearch"
      />

      <!-- Each column pairs the count, the "not expressed" card, and the search. -->
      <div class="grid gap-6 md:grid-cols-2">
        <SetPreferencesColumn
          ref="likes"
          preference-type="likes"
          v-model:selected-ids="currentLikes"
          v-model:no-preferences="currentNoLikes"
          :members="members"
          :member-name="currentMember?.name"
          :self-id="currentMember?.id"
          :opposing-ids="currentDislikes"
          @focus-other-column="dislikesColumnRef?.focus($event)"
        />
        <SetPreferencesColumn
          ref="dislikes"
          preference-type="dislikes"
          v-model:selected-ids="currentDislikes"
          v-model:no-preferences="currentNoDislikes"
          :members="members"
          :member-name="currentMember?.name"
          :self-id="currentMember?.id"
          :opposing-ids="currentLikes"
          @focus-other-column="likesColumnRef?.focus($event)"
        />
      </div>

      <!-- Hidden only at the minimum group size; larger rosters repeat the controls. -->
      <SetPreferencesCarousel
        v-show="membersCount > 10"
        v-model:current-index="currentIndex"
        :members="members"
        class="mt-9"
        :current-member="currentMember"
        @member-navigated="focusLikesSearch"
      />

      <!-- Progress: one dot per member. Ink is complete, gray is empty, the ring is current. -->
      <SetPreferencesProgress
        :members="members"
        :current-index="currentIndex"
        :current-member="currentMember"
        class="mt-6"
      />
    </div>
  </section>

  <StepsNavigation
    :enable-previous="true"
    :enable-next="canGoNext"
    :enable-restart="true"
    :enable-archive="true"
    @group-navigation-previous="goToStep('manageMembers')"
    @group-navigation-next="goToStep('summarizeData')"
    @group-navigation-restart="restartApp"
  />
</template>
