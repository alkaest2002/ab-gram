<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import BaseClickButton from "./BaseClickButton.vue";
import CheckIcon from "./icons/CheckIcon.vue";
import CopyIcon from "./icons/CopyIcon.vue";

import { useCopyLink } from "@/composables/useCopyLink";

// --- Constants ----------

// --- Props --------------
defineProps({
  // Visual style of the copy button (`solid`, `outline`, or `red`).
  buttonVariant: {
    type: String,
    default: "outline",
    validator: (value) => ["solid", "outline", "red"].includes(value),
  },
});

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------
const { copied, copyLink } = useCopyLink();

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <BaseClickButton :button-variant="buttonVariant" aria-live="polite" @click="copyLink">
    <template #icon>
      <CheckIcon v-if="copied" size="size-4" />
      <CopyIcon v-else size="size-4" />
    </template>
    <span class="grid place-items-center">
      <span class="col-start-1 row-start-1" :class="copied ? 'invisible' : 'visible'">
        Copia il link
      </span>
      <span class="col-start-1 row-start-1" :class="copied ? 'visible' : 'invisible'">
        Copiato!
      </span>
    </span>
  </BaseClickButton>
</template>
