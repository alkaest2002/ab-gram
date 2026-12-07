<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import DiscordCard from "@/components/ui/AppDiscordCard.vue";
import EduCard from "@/components/ui/AppCardEdu.vue";
import Hero from "./components/Hero.vue";
import GroupPreview from "./components/GroupPreview.vue";
import GroupSteps from "./components/GroupSteps.vue";
import Featurettes from "./components/Featurettes.vue";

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
      then the Discord and brochure cards.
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

      <!-- featurettes -->
      <section class="w-full">
        <Featurettes />
      </section>

      <!-- Discord / edu cards -->
      <section class="grid w-full gap-8 lg:grid-cols-2">
        <DiscordCard :button-variant="'solid'" />
        <EduCard />
      </section>
    </div>
  </div>
</template>
