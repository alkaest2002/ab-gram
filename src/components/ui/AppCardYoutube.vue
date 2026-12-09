<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import YoutubeIcon from "./icons/YoutubeIcon.vue";
import BaseCard from "./BaseCard.vue";
import BaseLinkButton from "./BaseLinkButton.vue";

// --- Constants ----------
const playlistUrl = "https://youtube.com/playlist?list=PLJ6XdTh7RVyk&si=Q1CSdF2KWAhI3x2S";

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

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <BaseCard>
    <template #eyebrow>Video tutorial</template>
    <template #title>Tutorial disponibili</template>

    Impara a usare AB-Gram velocemente seguendo i tutorial video pubblicati su YouTube.

    <template #actions>
      <BaseLinkButton
        :href="playlistUrl"
        target="_blank"
        rel="noopener noreferrer"
        :button-variant="buttonVariant"
      >
        <template #icon>
          <YoutubeIcon size="size-4" />
        </template>
        Guarda i tutorial
      </BaseLinkButton>
    </template>
  </BaseCard>
</template>
