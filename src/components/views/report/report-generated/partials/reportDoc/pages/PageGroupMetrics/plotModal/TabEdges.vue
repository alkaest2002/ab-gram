<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { ref } from "vue";

import BaseToggle from "@/components/ui/BaseToggle.vue";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // True while another tab is selected. `v-show` keeps this panel mounted, so
  // the inactive panel must also leave the accessibility tree.
  tabHidden: { type: Boolean, default: false },
  // Whether a regeneration is running: disables the edge switches.
  snaPlotIsRegenerating: { type: Boolean, default: false },
  // Current edge highlight, owned by the parent. Each switch is independent:
  // turning one on dims the other kind of edge, and both on leaves every edge
  // visible, since each kind is being highlighted.
  snaPlotEdgesConfig: {
    type: Object,
    default: () => ({ reciprocal: false, single: false }),
  },
});

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
// Local draft staged while the dialog is open. Initialized from the committed
// switches on mount (the modal remounts this tab on each open).
const reciprocal = ref(props.snaPlotEdgesConfig.reciprocal === true);
const single = ref(props.snaPlotEdgesConfig.single === true);

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
/**
 * Current draft, for the dialog's shared apply button.
 *
 * @returns {{ reciprocal: boolean, single: boolean }}
 */
function getDraft() {
  return { reciprocal: reciprocal.value, single: single.value };
}

// --- Expose -------------
defineExpose({ getDraft });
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
      <fieldset class="flex flex-col items-start gap-4" :disabled="snaPlotIsRegenerating">
        <legend class="sr-only">Mostra legami</legend>

        <BaseToggle
          v-model="reciprocal"
          label-position="right"
          :disabled="snaPlotIsRegenerating"
          size="sm"
        >
          <span class="text-xs">Evidenzia legami reciproci</span>
        </BaseToggle>

        <BaseToggle
          v-model="single"
          label-position="right"
          :disabled="snaPlotIsRegenerating"
          size="sm"
        >
          <span class="text-xs">Evidenzia legami singoli</span>
        </BaseToggle>
      </fieldset>
    </div>
  </form>
</template>
