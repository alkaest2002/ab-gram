<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, ref } from "vue";

import { storeToRefs } from "pinia";

import AppTransitionKeepAlive from "@/components/ui/AppTransitionKeepAlive.vue";
import { useGroupStore } from "@/stores/group";

import StepCreateProject from "./partials/steps/stepCreateProject/StepCreateProject.vue";
import StepImportProject from "./partials/steps/stepImportProject/StepImportProject.vue";
import StepLoadMembers from "./partials/steps/stepLoadMembers/StepLoadMembers.vue";
import StepManageMembers from "./partials/steps/stepManageMembers/StepManageMembers.vue";
import StepSetPreferences from "./partials/steps/stepSetPreferences/StepSetPreferences.vue";
import StepSummarizeData from "./partials/steps/stepSummarizeData/StepSummarizeData.vue";

// --- Constants ----------
const STATE_COMPONENTS = Object.freeze({
  createProject: StepCreateProject,
  importProject: StepImportProject,
  loadMembers: StepLoadMembers,
  manageMembers: StepManageMembers,
  setPreferences: StepSetPreferences,
  summarizeData: StepSummarizeData,
});

// --- Props --------------

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------
const groupStore = useGroupStore();
const { membersStatus } = storeToRefs(groupStore);

// --- TemplateRefs -------

// --- State --------------
const currentComponentName = ref(
  membersStatus.value === "empty" ? "createProject" : "manageMembers",
);

// UI state: the member to point the preferences carousel at when it opens.
// Set only by the report summary's "edit this member" cards; cleared on any
// other step navigation so a stale target can't re-apply later.
const memberIdToEdit = ref(null);

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
// Pass the target id only to the preferences step; the other steps ignore it.
const stepProps = computed(() => {
  if (currentComponentName.value === "setPreferences") {
    return { targetMemberId: memberIdToEdit.value };
  }
  return {};
});

// Navigation listeners are bound on every step. `group-edit-member` is bound
// only on the summary step, which is the only step that emits it.
const stepListeners = computed(() => ({
  "group-go-to-step": changeComponent,
  "group-restart-app": groupStore.resetStore,
  ...(currentComponentName.value === "summarizeData" ? { "group-edit-member": editMember } : {}),
}));

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function changeComponent(componentName) {
  memberIdToEdit.value = null;
  currentComponentName.value = componentName;
}

function editMember(memberId) {
  memberIdToEdit.value = memberId;
  currentComponentName.value = "setPreferences";
}

// --- Expose -------------
</script>

<template>
  <div class="page">
    <h1 class="sr-only">AB-Gram app</h1>
    <keep-alive>
      <AppTransitionKeepAlive :key="currentComponentName">
        <component
          :is="STATE_COMPONENTS[currentComponentName]"
          v-bind="stepProps"
          v-on="stepListeners"
        />
      </AppTransitionKeepAlive>
    </keep-alive>
  </div>
</template>
