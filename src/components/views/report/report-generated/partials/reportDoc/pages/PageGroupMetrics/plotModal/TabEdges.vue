<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import BaseToggle from "@/components/ui/BaseToggle.vue";

// --- Constants ----------

// --- Props --------------
defineProps({
  // True while another tab is selected. `v-show` keeps this panel mounted, so
  // the inactive panel must also leave the accessibility tree.
  tabHidden: { type: Boolean, default: false },
  // Whether a regeneration is running: disables the edge switches.
  isRegenerating: { type: Boolean, default: false },
});

// --- Model --------------
// Edge-highlight draft, owned by the dialog. Each switch is independent:
// turning one on dims the other kind of edge, and both on leaves every edge
// visible, since each kind is being highlighted.
const edges = defineModel({ type: Object, required: true });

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
  <form
    id="sna-tab-panel-edges"
    role="tabpanel"
    aria-labelledby="sna-tab-button-edges"
    :aria-hidden="tabHidden || undefined"
    class="mt-3 flex min-h-0 flex-1 flex-col"
    autocomplete="off"
  >
    <div class="min-h-0 flex-1 overflow-y-auto">
      <fieldset class="flex flex-col items-start gap-4" :disabled="isRegenerating">
        <legend class="sr-only">Mostra legami</legend>

        <BaseToggle
          v-model="edges.reciprocal"
          label-position="right"
          :disabled="isRegenerating"
          size="sm"
        >
          <span class="text-xs">Evidenzia legami reciproci</span>
        </BaseToggle>

        <BaseToggle
          v-model="edges.single"
          label-position="right"
          :disabled="isRegenerating"
          size="sm"
        >
          <span class="text-xs">Evidenzia legami singoli</span>
        </BaseToggle>
      </fieldset>
    </div>
  </form>
</template>
