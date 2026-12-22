<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed } from "vue";

import BaseToggle from "@/components/ui/BaseToggle.vue";
import { EDGE_TYPES, resolveFilterSelection } from "@/composables/report/useFilterState";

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
// Edge-selector draft, owned by the dialog. Each switch rewrites it: both on
// is `"all-on"`, both off is `"all-off"`, and exactly one on is `"custom"`.
const draftEdges = defineModel({ type: Object, required: true });

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------

// --- Computed -----------
// Kinds currently kept visible, derived from the draft intent.
const selectedEdges = computed(() => resolveFilterSelection("edges", draftEdges.value));

// v-model for the reciprocal switch.
const reciprocal = computed({
  get: () => selectedEdges.value.has("reciprocal"),
  set: (on) => setEdgeType("reciprocal", on),
});

// v-model for the single switch.
const single = computed({
  get: () => selectedEdges.value.has("single"),
  set: (on) => setEdgeType("single", on),
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
// Rewrite the draft as the preset that matches the resulting selection.
function setEdgeType(kind, on) {
  const next = new Set(selectedEdges.value);
  if (on) next.add(kind);
  else next.delete(kind);

  if (next.size === EDGE_TYPES.length) {
    draftEdges.value.typeOfFilter = "all-on";
    draftEdges.value.filterValue = null;
  } else if (next.size === 0) {
    draftEdges.value.typeOfFilter = "all-off";
    draftEdges.value.filterValue = null;
  } else {
    draftEdges.value.typeOfFilter = "custom";
    draftEdges.value.filterValue = [...next];
  }
}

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
          v-model="reciprocal"
          label-position="right"
          :disabled="isRegenerating"
          size="sm"
        >
          <span class="text-xs">Evidenzia legami reciproci</span>
        </BaseToggle>

        <BaseToggle v-model="single" label-position="right" :disabled="isRegenerating" size="sm">
          <span class="text-xs">Evidenzia legami singoli</span>
        </BaseToggle>
      </fieldset>
    </div>
  </form>
</template>
