<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import DiscordIcon from "./icons/DiscordIcon.vue";
import BaseCard from "./BaseCard.vue";
import BaseLinkButton from "./BaseLinkButton.vue";

// --- Constants ----------
const discordUrl = "https://discord.com/channels/1562511213198577874/1562511213961809953";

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
    <template #eyebrow>Comunità</template>
    <template #title>Entra nella comunità Discord</template>

    Unisciti alla community su Discord per fare domande e restare aggiornato sul progetto.

    <template #actions>
      <BaseLinkButton
        :href="discordUrl"
        target="_blank"
        rel="noopener noreferrer"
        :button-variant="buttonVariant"
      >
        <template #icon>
          <DiscordIcon size="size-4" fill-class="fill-current" stroke-class="stroke-none" />
        </template>
        Apri Discord
      </BaseLinkButton>
    </template>
  </BaseCard>
</template>
