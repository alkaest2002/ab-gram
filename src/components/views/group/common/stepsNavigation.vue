<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import BaseClickButton from "@/components/ui/BaseClickButton.vue";
import BaseTooltip from "@/components/ui/BaseTooltip.vue";

import { useDownload } from "@/composables/useDownload";
import { useExport } from "@/composables/useExport";

// --- Constants ----------

// --- Props --------------
defineProps({
  // Whether to render the previous-step button.
  showPrevious: { type: Boolean, default: true },
  // Whether to render the next-step button.
  showNext: { type: Boolean, default: true },
  // Whether to render the restart button.
  showRestart: { type: Boolean, default: true },
  // Whether to render the archive button.
  showArchive: { type: Boolean, default: true },
  // Whether the previous-step button is interactive.
  enablePrevious: { type: Boolean, default: false },
  // Whether the next-step button is interactive.
  enableNext: { type: Boolean, default: false },
  // Whether the restart button is interactive.
  enableRestart: { type: Boolean, default: false },
  // Whether the archive button is interactive.
  enableArchive: { type: Boolean, default: false },
});

// --- Model --------------

// --- Emits --------------
defineEmits([
  "group-navigation-archive",
  "group-navigation-next",
  "group-navigation-previous",
  "group-navigation-restart",
]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------
const { downloadJson } = useDownload();
const { exportStores } = useExport();

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
const handleDownload = () => {
  const { group: jsonData } = exportStores([{ store: "group" }]);
  downloadJson(jsonData, "group-data", "text/encoded", true, true);
};

// --- Expose -------------
</script>

<template>
  <div class="flex flex-wrap gap-2 justify-between mt-4">
    <div class="flex flex-wrap gap-2">
      <BaseTooltip v-show="showRestart" label="Ricomincia da capo">
        <BaseClickButton
          button-variant="outline"
          :disabled="!enableRestart"
          aria-label="Ricomincia da capo"
          @click="$emit('group-navigation-restart')"
        >
          <svg
            class="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <path d="M21 3v6h-6" />
          </svg>
        </BaseClickButton>
      </BaseTooltip>

      <BaseTooltip v-show="showArchive" label="Scarica progetto">
        <BaseClickButton
          button-variant="outline"
          :disabled="!enableArchive"
          aria-label="Scarica progetto"
          @click="handleDownload"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M12 15V3" />
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <path d="m7 10 5 5 5-5" />
          </svg>
        </BaseClickButton>
      </BaseTooltip>

      <BaseClickButton
        button-variant="outline"
        :disabled="!enablePrevious"
        @click="$emit('group-navigation-previous')"
      >
        <template #icon>
          <svg
            class="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </template>
        Indietro
      </BaseClickButton>
    </div>

    <BaseClickButton
      button-variant="outline"
      :disabled="!enableNext"
      @click="$emit('group-navigation-next')"
    >
      <template #icon>
        <svg
          class="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M9 6l6 6-6 6" />
        </svg>
      </template>
      Avanti
    </BaseClickButton>
  </div>
</template>
