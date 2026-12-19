<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

// --- Constants ----------

// --- Props --------------
defineProps({
  // True while another tab is selected. `v-show` keeps this panel mounted, so
  // the inactive panel must also leave the accessibility tree.
  tabHidden: { type: Boolean, default: false },
  // Whether a regeneration is running: disables the inputs while the plot is
  // being rebuilt off the main thread.
  isRegenerating: { type: Boolean, default: false },
});

// --- Model --------------
// Layout draft, owned by the dialog. Committed only when this form submits.
const layout = defineModel({ type: Object, required: true });

// --- Emits --------------
const emit = defineEmits(["regenerate"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
// Empty input becomes 0, matching the previous coercion. GroupPlot treats 0 as
// a finite value and regenerates; the "valori numerici validi" error stays for
// non-numeric results that never reach these setters.
const scalingRatio = computed({
  get: () => layout.value.scalingRatio,
  set: (value) => {
    layout.value.scalingRatio = Number(value) || 0;
  },
});
const gravity = computed({
  get: () => layout.value.gravity,
  set: (value) => {
    layout.value.gravity = Number(value) || 0;
  },
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function submit() {
  emit("regenerate");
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
            :disabled="isRegenerating"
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
            :disabled="isRegenerating"
            class="mt-1 w-full rounded border border-line bg-canvas px-2 py-1 text-xs text-ink outline-none transition-colors focus:border-ink disabled:opacity-50"
          />
        </label>
      </div>
    </div>
  </form>
</template>
