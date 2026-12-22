<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import BaseToggle from "@/components/ui/BaseToggle.vue";
import { resolveFilterSelection } from "@/composables/report/useFilterState";

import NodeToggleGrid from "./NodeToggleGrid.vue";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // True while another tab is selected. `v-show` keeps this panel mounted, so
  // the inactive panel must also leave the accessibility tree.
  tabHidden: { type: Boolean, default: false },
  // Whether a regeneration is running: disables the emphasis controls.
  isRegenerating: { type: Boolean, default: false },
  // Per-node metadata for the clickable node circles.
  nodeInfo: { type: Array, default: () => [] },
});

// --- Model --------------
// Emphasize-filter draft, owned by the dialog. A node click switches it to
// `"custom"` and stores the emphasized ids.
const draftEmphasize = defineModel({ type: Object, required: true });

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
// Nodes to keep emphasized, derived from the current draft and node metadata.
const emphasizedNodes = computed(() =>
  resolveFilterSelection("emphasize", draftEmphasize.value, props.nodeInfo),
);

// v-model: true when every node is emphasized. Toggling applies the matching
// all-on/all-off preset.
const allVisible = computed({
  get: () => props.nodeInfo.length > 0 && emphasizedNodes.value.size === props.nodeInfo.length,
  set: (value) => {
    draftEmphasize.value.typeOfFilter = value ? "all-on" : "all-off";
    draftEmphasize.value.filterValue = null;
  },
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function isEmphasized(id) {
  return emphasizedNodes.value.has(id);
}

function toggleNode(id) {
  const next = new Set(emphasizedNodes.value);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }

  draftEmphasize.value.typeOfFilter = "custom";
  draftEmphasize.value.filterValue = [...next];
}

// --- Expose -------------
</script>

<template>
  <form
    id="sna-tab-panel-emphasize"
    role="tabpanel"
    aria-labelledby="sna-tab-button-emphasize"
    :aria-hidden="tabHidden || undefined"
    class="mt-3 flex min-h-0 flex-1 flex-col"
    autocomplete="off"
  >
    <div class="min-h-0 flex-1 overflow-y-auto">
      <fieldset class="space-y-4" :disabled="isRegenerating">
        <legend class="sr-only">Mostra nodi</legend>

        <div class="mb-3">
          <BaseToggle
            v-model="allVisible"
            label-position="right"
            :disabled="isRegenerating"
            size="sm"
          >
            <span class="text-xs">Tutti</span>
          </BaseToggle>
        </div>

        <!-- Clickable node circles. Off is dimmed; a click emphasizes that node. -->
        <NodeToggleGrid
          :nodes="nodeInfo"
          :is-on="isEmphasized"
          on-class="border-transparent bg-ink text-canvas"
          :disabled="isRegenerating"
          @toggle="toggleNode"
        />
      </fieldset>
    </div>
  </form>
</template>
