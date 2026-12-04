<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, reactive } from "vue";

import { cloneEmphasisFilter, resolveDimmedNodes } from "@/composables/report/useNodeEmphasis";

import BaseClickButton from "@/components/ui/BaseClickButton.vue";
import BaseToggle from "@/components/ui/BaseToggle.vue";

// --- Props --------------
const props = defineProps({
  // True while another tab is selected. `v-show` keeps this panel mounted, so
  // the inactive panel must also leave the accessibility tree.
  tabHidden: { type: Boolean, default: false },
  // Whether a regeneration is running: disables the emphasis controls.
  snaPlotIsRegenerating: { type: Boolean, default: false },
  // Message shown when the last plot regeneration failed.
  snaPlotRegenerationError: { type: String, default: "" },
  // Per-node metadata for the clickable node circles.
  snaPlotNodeInfo: { type: Array, default: () => [] },
  // Current emphasis filter, owned by the parent.
  snaPlotEmphasisConfig: {
    type: Object,
    default: () => ({ typeOfFilter: "all-on", filterValue: null }),
  },
});

// --- Emits --------------
const emit = defineEmits(["sna-plot-apply-emphasis", "sna-plot-close-modal"]);

// --- Routers ------------

// --- Stores -------------

// --- State --------------
// Local draft staged while the dialog is open. It is initialized from the
// committed config on mount (the modal remounts this tab on each open) and only
// committed to the parent on submit.
const draftEmphasis = reactive(cloneEmphasisFilter(props.snaPlotEmphasisConfig));

// --- Composables --------

// --- Computed -----------
// Nodes to dim, derived from the current draft and node metadata.
const dimmedNodes = computed(() => resolveDimmedNodes(props.snaPlotNodeInfo, draftEmphasis));

// v-model: true when every node is emphasized. Toggling applies the matching
// all-on/all-off preset.
const allVisible = computed({
  get: () => props.snaPlotNodeInfo.length > 0 && dimmedNodes.value.size === 0,
  set: (value) => {
    draftEmphasis.typeOfFilter = value ? "all-on" : "all-off";
    draftEmphasis.filterValue = null;
  },
});

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function toggleNode(id) {
  const nextDimmed = new Set(dimmedNodes.value);
  if (nextDimmed.has(id)) {
    nextDimmed.delete(id);
  } else {
    nextDimmed.add(id);
  }

  draftEmphasis.typeOfFilter = "custom";
  draftEmphasis.filterValue = [...nextDimmed];
}

function submit() {
  emit("sna-plot-apply-emphasis", cloneEmphasisFilter(draftEmphasis));
}

function handleClose() {
  emit("sna-plot-close-modal");
}
</script>

<template>
  <form
    id="sna-tab-panel-emphasize"
    role="tabpanel"
    aria-labelledby="sna-tab-button-emphasize"
    :aria-hidden="tabHidden || undefined"
    class="mt-3 flex min-h-0 flex-1 flex-col"
    autocomplete="off"
    @submit.prevent="submit"
  >
    <div class="min-h-0 flex-1 overflow-y-auto">
      <fieldset class="space-y-4" :disabled="snaPlotIsRegenerating">
        <legend class="sr-only">Evidenzia</legend>

        <div class="mb-3">
          <BaseToggle
            v-model="allVisible"
            label-position="right"
            :disabled="snaPlotIsRegenerating"
            size="sm"
          >
            <span class="text-xs">Tutti</span>
          </BaseToggle>
        </div>

        <!-- (c) Clickable node circles ─────────────────────── -->
        <div class="flex flex-wrap gap-2">
          <button
            v-for="node in snaPlotNodeInfo"
            :key="node.id"
            type="button"
            class="inline-flex size-6 items-center justify-center rounded-full border text-micro font-semibold leading-none transition-all hover:opacity-80"
            :class="
              !dimmedNodes.has(node.id)
                ? 'border-transparent bg-ink text-canvas'
                : 'border-line bg-canvas text-muted'
            "
            :title="node.id"
            :aria-pressed="!dimmedNodes.has(node.id)"
            @click="toggleNode(node.id)"
          >
            {{ node.id }}
          </button>
        </div>
      </fieldset>
      <p v-if="snaPlotRegenerationError" class="mt-2 text-xs text-reject">
        {{ snaPlotRegenerationError }}
      </p>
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
