<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { onBeforeUnmount } from "vue";

import BaseLinkButton from "@/components/ui/BaseLinkButton.vue";
import WarningIcon from "@/components/ui/icons/WarningIcon.vue";

import { useAppStore } from "@/stores/app";

// --- Constants ----------

// --- Props --------------
defineProps({
  // Route the action button navigates to.
  to: { type: [String, Object], default: null },
  // Replace the current history entry instead of pushing a new one.
  replace: { type: Boolean, default: false },
});

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------
const appStore = useAppStore();

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------
onBeforeUnmount(() => {
  appStore.resetNotifyData();
});

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <div class="mx-auto flex w-full max-w-xl flex-col items-center px-6 py-14 text-center">
    <slot name="icon">
      <WarningIcon size="size-18" :stroke-width="1.5" />
    </slot>

    <div class="mt-1 space-y-3">
      <p class="eyebrow">
        Errore <span class="font-extrabold"><slot name="errorNumber">400</slot></span>
      </p>
      <h1>
        <slot name="title"> Ops! Qualcosa è andato storto </slot>
      </h1>
      <div class="mx-auto max-w-[52ch] text-sm leading-relaxed text-ink">
        <slot name="text" :notifyData="appStore.notifyData">
          Se pensi che si tratti di un bug, segnala il problema al gestore del sito.
        </slot>
      </div>
    </div>

    <div class="mt-10 flex w-full flex-col items-center gap-4">
      <BaseLinkButton :to="to" :replace="replace" button-variant="solid">
        <slot name="buttonLabel" />
      </BaseLinkButton>
    </div>
  </div>
</template>
