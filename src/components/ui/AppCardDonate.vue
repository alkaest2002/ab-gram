<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import HeartIcon from "./icons/HeartIcon.vue";
import BaseCard from "./BaseCard.vue";
import BaseLinkButton from "./BaseLinkButton.vue";

// --- Constants ----------
const donationUrl = "https://donate.stripe.com/4gM6oH21z5ov7Yq59pcV201";

// --- Props --------------
defineProps({
  // Visual style of the card action (`solid`, `outline`, or `red`).
  buttonVariant: {
    type: String,
    default: "solid",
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
    <template #eyebrow>Sostieni il progetto</template>
    <template #title>Ti è stata utile l'app?</template>

    Offrici un caffè con una piccola donazione volontaria e libera, tramite &copy; Stripe.

    <template #actions>
      <BaseLinkButton
        :href="donationUrl"
        target="_blank"
        rel="noopener noreferrer"
        :button-variant="buttonVariant"
      >
        <template #icon>
          <HeartIcon size="size-4" />
        </template>
        Dona con Stripe
      </BaseLinkButton>
    </template>
  </BaseCard>
</template>
