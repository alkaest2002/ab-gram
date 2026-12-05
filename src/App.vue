<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import { useRoute, RouterView } from "vue-router";

import AppTransitionContent from "@/components/ui/AppTransitionContent.vue";
import DefaultLayout from "@/components/layouts/DefaultLayout.vue";
import EmptyLayout from "@/components/layouts/EmptyLayout.vue";
import ReportLayout from "@/components/layouts/ReportLayout.vue";

// --- Props --------------

// --- Model --------------

// --- Emits --------------

// --- Routers ------------
const route = useRoute();

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
const layouts = {
  DefaultLayout,
  EmptyLayout,
  ReportLayout,
};

// --- Composables --------

// --- Computed -----------
const layout = computed(() => layouts[route.meta.layout] ?? DefaultLayout);

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
</script>

<template>
  <component :is="layout">
    <RouterView v-slot="{ Component }">
      <AppTransitionContent appear>
        <component :is="Component" />
      </AppTransitionContent>
    </RouterView>
  </component>
</template>
