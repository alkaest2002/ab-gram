<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, ref } from "vue";

import BaseToggle from "@/components/ui/BaseToggle.vue";
import { palette } from "@/utils/palette.js";

// --- Constants ----------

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

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
// Local draft staged while the dialog is open. Initialized from the committed
// selection on mount (the modal remounts this tab on each open).
const coloredIds = ref([...(props.snaPlotColorConfig.nodeIds ?? [])]);

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
const colored = computed(() => new Set(coloredIds.value));

// v-model: on when every node is colored. Toggling selects or clears them all.
const allColored = computed({
  get: () =>
    props.snaPlotNodeInfo.length > 0 && coloredIds.value.length === props.snaPlotNodeInfo.length,
  set: (value) => {
    coloredIds.value = value ? props.snaPlotNodeInfo.map((node) => node.id) : [];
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

/**
 * Current draft, for the dialog's shared apply button.
 *
 * @returns {string[]} The node ids to color.
 */
function getDraft() {
  return [...coloredIds.value];
}

// --- Expose -------------
defineExpose({ getDraft });
</script>

<template>
  <form
    id="sna-tab-panel-color"
    role="tabpanel"
    aria-labelledby="sna-tab-button-color"
    :aria-hidden="tabHidden || undefined"
    class="mt-3 flex min-h-0 flex-1 flex-col"
    autocomplete="off"
  >
    <div class="min-h-0 flex-1 overflow-y-auto">
      <fieldset class="space-y-4" :disabled="snaPlotIsRegenerating">
        <legend class="sr-only">Colora nodi</legend>

        <div class="mb-3">
          <BaseToggle
            v-model="allColored"
            label-position="right"
            :disabled="snaPlotIsRegenerating"
            size="sm"
          >
            <span class="text-xs">Tutti</span>
          </BaseToggle>
        </div>

        <!-- Clickable node circles. Off is the resting state; a click colors
             that node and its outgoing edges, as emphasis does. -->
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
  </form>
</template>
