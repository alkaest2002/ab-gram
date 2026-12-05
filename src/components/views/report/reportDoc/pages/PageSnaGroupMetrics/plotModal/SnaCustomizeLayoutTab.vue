<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, reactive } from "vue";

import BaseClickButton from "@/components/ui/BaseClickButton.vue";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // True while another tab is selected. `v-show` keeps this panel mounted, so
  // the inactive panel must also leave the accessibility tree.
  tabHidden: { type: Boolean, default: false },
  // Whether a regeneration is running: disables the inputs while the plot is
  // being rebuilt off the main thread.
  snaPlotIsRegenerating: { type: Boolean, default: false },
  // Message shown when the last plot regeneration failed.
  snaPlotRegenerationError: { type: String, default: "" },
  // Current layout config, owned by the parent.
  snaPlotLayoutConfig: {
    type: Object,
    default: () => ({ scalingRatio: 0.6, gravity: 1.1 }),
  },
});

// --- Model --------------

// --- Emits --------------
const emit = defineEmits(["sna-plot-regenerate-layout", "sna-plot-close-modal"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
// Local draft staged while the dialog is open. It is initialized from the
// committed config on mount (the modal remounts this tab on each open) and only
// committed to the parent on submit.
const draft = reactive({ ...props.snaPlotLayoutConfig });

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
const scalingRatio = computed({
  get: () => draft.scalingRatio,
  set: (value) => {
    draft.scalingRatio = Number(value) || 0;
  },
});
const gravity = computed({
  get: () => draft.gravity,
  set: (value) => {
    draft.gravity = Number(value) || 0;
  },
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function submit() {
  emit("sna-plot-regenerate-layout", { ...draft });
}

function handleClose() {
  emit("sna-plot-close-modal");
}

// --- Expose -------------
</script>

<template>
  <form
    id="sna-tab-panel-layout"
    role="tabpanel"
    aria-labelledby="sna-tab-button-layout"
    :aria-hidden="tabHidden || undefined"
    class="mt-3 flex min-h-0 flex-1 flex-col"
    autocomplete="off"
    @submit.prevent="submit"
  >
    <div class="min-h-0 flex-1 overflow-y-auto">
      <div class="flex items-end gap-3">
        <label class="flex-1">
          <span class="text-xs text-muted">Scaling ratio</span>
          <input
            v-model.number="scalingRatio"
            type="number"
            name="scaling-ratio"
            autocomplete="off"
            step="0.1"
            min="0"
            :disabled="snaPlotIsRegenerating"
            class="mt-1 w-full rounded border border-line bg-canvas px-2 py-1 text-xs text-ink outline-none transition-colors focus:border-ink disabled:opacity-50"
          />
        </label>
        <label class="flex-1">
          <span class="text-xs text-muted">Gravity</span>
          <input
            v-model.number="gravity"
            type="number"
            name="gravity"
            autocomplete="off"
            step="0.1"
            min="0"
            :disabled="snaPlotIsRegenerating"
            class="mt-1 w-full rounded border border-line bg-canvas px-2 py-1 text-xs text-ink outline-none transition-colors focus:border-ink disabled:opacity-50"
          />
        </label>
      </div>
      <p v-if="snaPlotRegenerationError" class="mt-2 text-xs text-reject">
        {{ snaPlotRegenerationError }}
      </p>
    </div>

    <div class="flex shrink-0 gap-3 pt-5">
      <BaseClickButton
        class="h-6 flex-1 px-2 py-0 text-xs leading-none"
        button-variant="outline"
        @click="handleClose"
      >
        Annulla
      </BaseClickButton>
      <BaseClickButton
        class="h-6 flex-1 px-2 py-0 text-xs leading-none"
        type="submit"
        button-variant="solid"
      >
        Rigenera grafico
      </BaseClickButton>
    </div>
  </form>
</template>
