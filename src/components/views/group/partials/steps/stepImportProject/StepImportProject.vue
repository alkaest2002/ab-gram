<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, ref } from "vue";

import { useGroupStore } from "@/stores/group";

import StepHeader from "@/components/views/group/partials/common/StepHeader.vue";
import StepNavigation from "@/components/views/group/partials/common/StepNavigation.vue";
import BaseFileIngest from "@/components/ui/BaseFileIngest.vue";

import { useGroupNavigation } from "@/composables/groups/useGroupNavigation";
import { useGroupValidateData } from "@/composables/groups/useGroupValidateData";

// --- Constants ----------

// --- Props --------------

// --- Model --------------

// --- Emits --------------
const emit = defineEmits(["group-go-to-step", "group-restart-app"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------
const groupStore = useGroupStore();

// --- TemplateRefs -------

// --- State --------------
const ingestedCount = ref(null);

// --- Injections ---------

// --- Composables --------
const { validate } = useGroupValidateData();
const { goToStep, restartApp } = useGroupNavigation(emit);

// --- Computed -----------
const hasImported = computed(() => ingestedCount.value !== null);

const importedSummary = computed(() => {
  if (ingestedCount.value === null) return "";
  const label = ingestedCount.value === 1 ? "membro importato" : "membri importati";
  return `${ingestedCount.value} ${label}`;
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
// Base64-decode a UTF-8 string, mirroring `encodeBase64` in useDownload.
function decodeBase64(value) {
  const binary = atob(value);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function ingestArchive(lines) {
  const invalidArchive = "Il file non è un archivio sociogramma valido.";
  let parsed;
  try {
    parsed = JSON.parse(decodeBase64(lines.join("").trim()));
  } catch {
    throw new Error(invalidArchive);
  }

  const result = validate(parsed);
  if (!result.isValid) {
    const message = result.errors.map((e) => `&middot; ${e}`).join("\n") || invalidArchive;
    throw new Error(message);
  }

  // Replace the store state with the validated snapshot: reset first, then
  // copy each known state key out of the loaded json.
  groupStore.resetStore();
  for (const key of Object.keys(groupStore.$state)) {
    if (key in result.data) {
      groupStore.$state[key] = result.data[key];
    }
  }

  return result.data.members.length;
}

// --- Expose -------------
</script>

<template>
  <section class="card space-y-6">
    <StepHeader>
      <template #eyebrow>Passaggio 1 di 4</template>
      <template #title>Vuoi riprendere un progetto archiviato?</template>
      Se hai già salvato un sociogramma, puoi ricaricarlo da un file archiviato. In alternativa
      prosegui per crearne uno nuovo.
    </StepHeader>

    <div class="h-px w-full bg-line" aria-hidden="true"></div>

    <BaseFileIngest v-model:count="ingestedCount" :post-process-function="ingestArchive">
      <template #label>Importa da file</template>
      Il file deve contenere un archivio valido.
      <template #summary>{{ importedSummary }}.</template>
    </BaseFileIngest>
  </section>

  <StepNavigation
    :enable-previous="true"
    :enable-next="hasImported"
    :enable-restart="hasImported"
    :enable-archive="hasImported"
    @group-navigation-previous="goToStep('createProject')"
    @group-navigation-next="goToStep('manageMembers')"
    @group-navigation-restart="restartApp"
  />
</template>
