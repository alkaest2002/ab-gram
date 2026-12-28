<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import YoutubeCard from "@/components/ui/AppCardYoutube.vue";
import DiscordCard from "@/components/ui/AppDiscordCard.vue";

import Featurettes from "./partials/Featurettes.vue";
import GroupPreview from "./partials/GroupPreview.vue";
import GroupSteps from "./partials/GroupSteps.vue";
import Hero from "./partials/Hero.vue";

// --- Constants ----------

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
  <!--
      Centred column of home sections: hero, group preview, steps, featurettes,
      then the Discord and YouTube cards.
    -->
  <div class="page home py-12 sm:py-16">
    <div class="flex flex-col items-center gap-16 text-center sm:gap-16">
      <!-- Hero -->
      <section class="w-full">
        <Hero />
      </section>

      <!-- Group -->
      <section class="w-full max-w-212.5">
        <GroupPreview />
      </section>

      <!-- Group Steps -->
      <section class="w-full max-w-212.5">
        <GroupSteps />
      </section>

      <!-- Featurettes -->
      <section class="w-full">
        <Featurettes />
      </section>

      <!-- Discord / YouTube cards -->
      <section class="grid w-full gap-8 text-left lg:grid-cols-2">
        <DiscordCard />
        <YoutubeCard :button-variant="'solid'" />
      </section>
    </div>
  </div>
</template>
