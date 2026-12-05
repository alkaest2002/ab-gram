<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import EmailIcon from "./icons/EmailIcon.vue";
import BaseCard from "./BaseCard.vue";
import BaseClickButton from "./BaseClickButton.vue";

// --- Constants ----------

// --- Props --------------
defineProps({
  // Visual style of the card action.
  buttonVariant: {
    type: String,
    default: "outline",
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
const openEmail = () => {
  window.location.href = "mailto:info@ab-gram.com";
};

// --- Expose -------------
</script>

<template>
  <BaseCard>
    <template #eyebrow>Contatti</template>
    <template #title>Hai una domanda?</template>

    Scrivici se hai bisogno di informazioni supplementari. Cercheremo di risponderti il prima
    possibile.

    <template #actions>
      <BaseClickButton :button-variant="buttonVariant" @click="openEmail">
        <template #icon>
          <EmailIcon size="size-4" />
        </template>
        info@ab-gram.com
      </BaseClickButton>
    </template>
  </BaseCard>
</template>
