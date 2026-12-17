<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, ref } from "vue";

import { storeToRefs } from "pinia";

import { useGroupStore } from "@/stores/group";

import StepHeader from "@/components/views/group/partials/common/StepHeader.vue";
import StepNavigation from "@/components/views/group/partials/common/StepNavigation.vue";
import BaseFileIngest from "@/components/ui/BaseFileIngest.vue";
import SortMembers from "./SortMembers.vue";

import { useGroupNavigation } from "@/composables/groups/useGroupNavigation";

import { buildMembers, normalizeNames, orderNames } from "@/utils/group/memberHelpers";

// --- Constants ----------

// --- Props --------------

// --- Model --------------

// --- Emits --------------
const emit = defineEmits(["group-go-to-step", "group-restart-app"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------
// Get the group store and its state.
const groupStore = useGroupStore();
const { maxMemberNameLength, maxMembersCount } = storeToRefs(groupStore);

// --- TemplateRefs -------

// --- State --------------
const ingestedCount = ref(null);

// How imported names are ordered: "as-is" keeps the file order,
// "alphabetical" sorts them lexicographically, "shuffle" randomizes them.
const orderMode = ref("as-is");

// --- Injections ---------

// --- Composables --------
const { goToStep, restartApp } = useGroupNavigation(emit);

// --- Computed -----------
// The load step only needs at least one member to advance. Blank or duplicated
// names are reviewed and fixed in the following "manage members" step.
const hasLoaded = computed(() => ingestedCount.value > 0);

const loadedSummary = computed(() => {
  if (ingestedCount.value === null) return "";
  const label = ingestedCount.value === 1 ? "nome caricato" : "nomi caricati";
  return `${ingestedCount.value} ${label}`;
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function ingestMembers(lines) {
  const normalizedNames = normalizeNames(lines);
  if (normalizedNames.length === 0) {
    throw new Error("Il file non contiene nominativi.");
  }

  const orderedNames = orderNames(normalizedNames, orderMode.value);
  const loadedMembers = buildMembers(orderedNames);
  groupStore.initMembers(loadedMembers);
  return loadedMembers.length;
}

// --- Expose -------------
</script>

<template>
  <section class="card space-y-6">
    <StepHeader>
      <template #eyebrow>Passaggio 1 di 4</template>
      <template #title>Carica l'elenco dei nominativi</template>
      Il file di testo deve contenere un elenco di nominativi (min
      {{ groupStore.minMembersCount }}, max {{ groupStore.maxMembersCount }}). Ogni nominativo è
      limitato a {{ groupStore.maxMemberNameLength }} caratteri.
    </StepHeader>

    <div class="h-px w-full bg-line" aria-hidden="true"></div>

    <SortMembers v-model="orderMode" />

    <div class="h-px w-full bg-line" aria-hidden="true"></div>

    <BaseFileIngest
      v-model:count="ingestedCount"
      :max-lines="maxMembersCount"
      :max-line-length="maxMemberNameLength"
      :post-process-function="ingestMembers"
    >
      <template #label>{{
        ingestedCount > 0 ? "Carica un altro file" : "Carica il file"
      }}</template>
      Elenco dei nominativi (es., Rossi Mario), uno per riga.
      <template #summary>{{ loadedSummary }}.</template>
    </BaseFileIngest>
  </section>

  <StepNavigation
    :enable-previous="true"
    :enable-next="hasLoaded"
    :enable-restart="hasLoaded"
    :enable-archive="hasLoaded"
    @group-navigation-previous="goToStep('createProject')"
    @group-navigation-next="goToStep('manageMembers')"
    @group-navigation-restart="restartApp"
  />
</template>
