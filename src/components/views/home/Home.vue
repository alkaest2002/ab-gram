<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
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
      Centred column of home sections: hero with the example sociogram, steps,
      then featurettes.
    -->
  <div class="page home py-12 sm:py-20">
    <div class="flex flex-col items-center text-center">
      <!-- Hero -->
      <section class="w-full">
        <Hero />
      </section>

      <!-- Group: the example sociogram sits right under the hero, as its picture. -->
      <section class="mt-16 w-full sm:mt-20">
        <GroupPreview />
      </section>

      <!-- Group Steps -->
      <section class="mt-16 w-full sm:mt-20">
        <GroupSteps />
      </section>

      <!-- Featurettes -->
      <section class="mt-16 w-full sm:mt-20">
        <Featurettes />
      </section>
    </div>
  </div>
</template>
