<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import BaseLinkButton from "@/components/ui/BaseLinkButton.vue";
import YoutubeIcon from "@/components/ui/icons/YoutubeIcon.vue";

// --- Constants ----------
// Same playlist as the video tutorial card (AppCardYoutube.vue).
const playlistUrl = "https://youtube.com/playlist?list=PLJ6XdTh7RVyk&si=Q1CSdF2KWAhI3x2S";

// --- Props --------------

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
  <div class="hero">
    <p class="eyebrow tracking-widest">Sociometria nel browser</p>

    <h1
      class="mx-auto mt-6 max-w-[18ch] font-display text-hero leading-[1.04] font-bold tracking-tighter text-balance text-ink"
    >
      Analizza le
      <em class="block">
        dinamiche dei
        <span class="text-accent">gruppi</span>
      </em>
    </h1>

    <p class="mx-auto mt-8 max-w-[46ch] text-lg leading-relaxed text-balance sm:text-xl">
      Registra
      <strong class="font-semibold text-accent">scelte</strong> e
      <strong class="font-semibold text-reject">rifiuti</strong>
      dei membri di un gruppo. AB-Gram pensa al resto.
    </p>

    <div class="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
      <BaseLinkButton to="/group" class="group w-full justify-center px-5 py-2.5 sm:w-auto">
        Apri l'app Ab-Gram
        <span aria-hidden="true" class="transition-transform group-hover:translate-x-0.5">→</span>
      </BaseLinkButton>
      <BaseLinkButton
        :href="playlistUrl"
        target="_blank"
        rel="noopener noreferrer"
        button-variant="outline"
        class="w-full justify-center px-5 py-2.5 sm:w-auto"
      >
        <YoutubeIcon size="size-4" />
        Guarda i tutorial
      </BaseLinkButton>
    </div>
  </div>
</template>
