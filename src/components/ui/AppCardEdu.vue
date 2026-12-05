<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import BaseCard from "./BaseCard.vue";
import BaseLinkButton from "./BaseLinkButton.vue";
import FileIcon from "./icons/FileIcon.vue";

// --- Props --------------
defineProps({
  // Visual style of the card action (`solid`, `outline`, or `red`).
  buttonVariant: {
    type: String,
    default: "outline",
    validator: (value) => ["solid", "outline", "red"].includes(value),
  },
});

// --- Model --------------

// --- Emits --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
const brochureUrl = `${import.meta.env.BASE_URL}ab-gram%20depliant.pdf`;

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
</script>

<template>
  <BaseCard>
    <template #eyebrow>Segnala il progetto</template>
    <template #title>Insegni in una scuola pubblica?</template>

    Se questo progetto ti è stato utile, segnalalo al Ministero dell'Istruzione e del Merito.

    <template #actions>
      <BaseLinkButton
        :href="brochureUrl"
        target="_blank"
        rel="noopener noreferrer"
        :button-variant="buttonVariant"
      >
        <template #icon>
          <FileIcon size="size-4" />
        </template>
        Apri il dépliant
      </BaseLinkButton>
    </template>
  </BaseCard>
</template>
