<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, ref } from "vue";

import { palette } from "@/utils/palette.js";

import BaseClickButton from "@/components/ui/BaseClickButton.vue";
import BaseToggle from "@/components/ui/BaseToggle.vue";

// --- Props --------------
const props = defineProps({
  // True while another tab is selected. `v-show` keeps this panel mounted, so
  // the inactive panel must also leave the accessibility tree.
  tabHidden: { type: Boolean, default: false },
  // Whether a regeneration is running: disables the coloring controls.
  snaPlotIsRegenerating: { type: Boolean, default: false },
  // Per-node metadata for the clickable node circles.
  snaPlotNodeInfo: { type: Array, default: () => [] },
  // Current colored-node selection, owned by the parent.
  snaPlotColorConfig: {
    type: Object,
    default: () => ({ nodeIds: [] }),
  },
});

// --- Emits --------------
const emit = defineEmits(["sna-plot-apply-color", "sna-plot-close-modal"]);

// --- Routers ------------

// --- Stores -------------

// --- State --------------
// Local draft staged while the dialog is open. Initialized from the committed
// selection on mount (the modal remounts this tab on each open).
const coloredIds = ref([...(props.snaPlotColorConfig.nodeIds ?? [])]);

// --- Composables --------

// --- Computed -----------
const colored = computed(() => new Set(coloredIds.value));

// v-model: on while nothing is colored. Turning it on clears the selection;
// turning it off does nothing, since there is no "select every node" preset.
const noneSelected = computed({
  get: () => coloredIds.value.length === 0,
  set: (value) => {
    if (value) coloredIds.value = [];
  },
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function toggleNode(id) {
  const next = new Set(colored.value);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  coloredIds.value = [...next];
}

function submit() {
  emit("sna-plot-apply-color", [...coloredIds.value]);
}

function handleClose() {
  emit("sna-plot-close-modal");
}
</script>

<template>
  <form
    id="sna-tab-panel-color"
    role="tabpanel"
    aria-labelledby="sna-tab-button-color"
    :aria-hidden="tabHidden || undefined"
    class="mt-3 flex min-h-0 flex-1 flex-col"
    autocomplete="off"
    @submit.prevent="submit"
  >
    <div class="min-h-0 flex-1 overflow-y-auto">
      <fieldset class="space-y-4" :disabled="snaPlotIsRegenerating">
        <legend class="sr-only">Colora</legend>

        <div class="mb-3">
          <BaseToggle
            v-model="noneSelected"
            label-position="right"
            :disabled="snaPlotIsRegenerating"
            size="sm"
          >
            <span class="text-xs">Nessuno</span>
          </BaseToggle>
        </div>

        <!-- Clickable node circles. Off is the resting state; a click colors
             that node and every edge that touches it. -->
        <div class="flex flex-wrap gap-2">
          <button
            v-for="node in snaPlotNodeInfo"
            :key="node.id"
            type="button"
            class="inline-flex size-6 items-center justify-center rounded-full border text-micro font-semibold leading-none transition-all hover:opacity-80"
            :class="
              colored.has(node.id)
                ? 'border-transparent text-canvas'
                : 'border-line bg-canvas text-muted'
            "
            :style="colored.has(node.id) ? { backgroundColor: palette.warn } : undefined"
            :title="node.id"
            :aria-pressed="colored.has(node.id)"
            @click="toggleNode(node.id)"
          >
            {{ node.id }}
          </button>
        </div>
      </fieldset>
    </div>

    <div class="flex shrink-0 gap-3 pt-5">
      <BaseClickButton class="flex-1 px-3 py-1 text-xs" @click="handleClose">
        Annulla
      </BaseClickButton>
      <BaseClickButton class="flex-1 px-3 py-1 text-xs" type="submit" button-variant="solid">
        Mostra grafico
      </BaseClickButton>
    </div>
  </form>
</template>
