<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { palette } from "@/utils/palette.js";
import BasePage from "../BasePage.vue";
import SnaGroupPlot from "./SnaGroupPlot.vue";
import SnaGroupTabular from "./SnaGroupTabular.vue";

// --- Constants ----------
// Per-type page details. The plot carries its own accent; the fallback
// below only kicks in when it does not.
const SNA_CONFIG = {
  likes: {
    accentColor: palette.accent,
    pageTitle: "Rete delle scelte",
  },
  dislikes: {
    accentColor: palette.reject,
    pageTitle: "Rete dei rifiuti",
  },
};

// --- Props --------------
const props = defineProps({
  // Preference network this page describes (`"likes"` or `"dislikes"`).
  typeOfSna: {
    type: String,
    required: true,
    validator: (value) => ["likes", "dislikes"].includes(value),
  },
  // Members used to rebuild the graph during plot regeneration.
  members: { type: Array, default: () => [] },
  // Network plot payload for this preference type.
  snaPlot: { type: Object, default: null },
  // Group-level SNA metrics for this preference network.
  snaMetrics: { type: Object, default: () => ({}) },
  // Complementary Moreno metrics for this preference network.
  morenoMetrics: { type: Object, default: () => ({}) },
  // Per-node metadata for the plot emphasis controls.
  nodeInfo: { type: Array, default: () => [] },
});

// --- Model --------------

// --- Emits --------------
const emit = defineEmits(["regenerate-sna-plot"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
const config = SNA_CONFIG[props.typeOfSna] ?? SNA_CONFIG.likes;

// Reuse the plot's own accent so the metric bars and legend stay in the same
// hue as the graph, falling back to the type-specific color otherwise.
const accentColor = props.snaPlot?.accentColor ?? config.accentColor;

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <BasePage>
    <template #pageTitle>
      <h2 :id="`${props.typeOfSna}Network`" class="text-report-title">{{ config.pageTitle }}</h2>
    </template>

    <template #default>
      <div class="sna-layout">
        <SnaGroupPlot
          :initial-svg="snaPlot.svg ?? ''"
          :accent-color="accentColor"
          :type-of-sna="typeOfSna"
          :members="members"
          :node-info="nodeInfo"
          @regenerate-sna-plot="emit('regenerate-sna-plot', $event)"
        />
        <SnaGroupTabular
          :sna-metrics="snaMetrics"
          :moreno-metrics="morenoMetrics"
          :type-of-sna="typeOfSna"
          :accent-color="accentColor"
        />
      </div>
    </template>
  </BasePage>
</template>

<style scoped>
/* Column flex container. The plot and stats bands set their own flex bases
   (60% / 40%). Those percentages resolve because the content cell has a
   definite height (see BasePage). */
.sna-layout {
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>
