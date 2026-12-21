<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import BaseToggle from "@/components/ui/BaseToggle.vue";
import { resolveColorizedNodes } from "@/composables/report/useNodeColorize";
import { palette } from "@/utils/palette.js";

import NodeToggleGrid from "./NodeToggleGrid.vue";

// --- Constants ----------
// Warn fill is not a Tailwind class here: the plot uses the palette token, and
// the circles should match that exact color.
const COLORED_STYLE = Object.freeze({ backgroundColor: palette.warn });

// --- Props --------------
const props = defineProps({
  // True while another tab is selected. `v-show` keeps this panel mounted, so
  // the inactive panel must also leave the accessibility tree.
  tabHidden: { type: Boolean, default: false },
  // Whether a regeneration is running: disables the coloring controls.
  isRegenerating: { type: Boolean, default: false },
  // Per-node metadata for the clickable node circles.
  nodeInfo: { type: Array, default: () => [] },
});

// --- Model --------------
// Colorize-filter draft, owned by the dialog. A node click switches it to
// `"custom"` and stores the colored ids.
const draftColor = defineModel({ type: Object, required: true });

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
// Nodes to recolor, derived from the current draft and node metadata.
const colorizedNodes = computed(() => resolveColorizedNodes(props.nodeInfo, draftColor.value));

// v-model: on when every node is colored. Toggling applies the matching
// all-on/all-off preset.
const allColored = computed({
  get: () => props.nodeInfo.length > 0 && colorizedNodes.value.size === props.nodeInfo.length,
  set: (value) => {
    draftColor.value.typeOfFilter = value ? "all-on" : "all-off";
    draftColor.value.filterValue = null;
  },
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function isColored(id) {
  return colorizedNodes.value.has(id);
}

function toggleNode(id) {
  const next = new Set(colorizedNodes.value);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }

  draftColor.value.typeOfFilter = "custom";
  draftColor.value.filterValue = [...next];
}

// --- Expose -------------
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
      <fieldset class="space-y-4" :disabled="isRegenerating">
        <legend class="sr-only">Colora nodi</legend>

        <div class="mb-3">
          <BaseToggle
            v-model="allColored"
            label-position="right"
            :disabled="isRegenerating"
            size="sm"
          >
            <span class="text-xs">Tutti</span>
          </BaseToggle>
        </div>

        <!-- Clickable node circles. Off is the resting state; a click colors
             that node and its outgoing edges, as emphasis does. -->
        <NodeToggleGrid
          :nodes="nodeInfo"
          :is-on="isColored"
          on-class="border-transparent text-canvas"
          :on-style="COLORED_STYLE"
          :disabled="isRegenerating"
          @toggle="toggleNode"
        />
      </fieldset>
    </div>
  </form>
</template>
