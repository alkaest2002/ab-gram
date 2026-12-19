<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { ref, useTemplateRef, watch } from "vue";

import BaseClickButton from "@/components/ui/BaseClickButton.vue";
import { useDisclosure } from "@/composables/useDisclosure";

import TabColor from "./TabColor.vue";
import TabEdges from "./TabEdges.vue";
import TabEmphasis from "./TabEmphasis.vue";
import TabLayout from "./TabLayout.vue";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  // Whether a regeneration is running: disables the form while the plot is
  // being rebuilt off the main thread.
  snaPlotIsRegenerating: { type: Boolean, default: false },
  // Message shown when the last plot regeneration failed.
  snaPlotRegenerationError: { type: String, default: "" },
  // Per-node metadata for the emphasis controls.
  snaPlotNodeInfo: { type: Array, default: () => [] },
  // Current SVG configuration snapshot, owned by GroupPlot.
  snaPlotConfig: {
    type: Object,
    default: () => ({
      emphasis: { typeOfFilter: "all-on", filterValue: null },
      layout: { scalingRatio: 0.6, gravity: 1.1 },
      color: { nodeIds: [] },
      edges: { reciprocal: false, single: false },
    }),
  },
});

// --- Model --------------

// --- Emits --------------
const emit = defineEmits([
  "sna-plot-close-modal",
  "sna-plot-apply-color",
  "sna-plot-apply-edges",
  "sna-plot-apply-emphasis",
  "sna-plot-regenerate-layout",
]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------
const emphasisTab = useTemplateRef("emphasisTab");
const colorTab = useTemplateRef("colorTab");
const edgesTab = useTemplateRef("edgesTab");

// --- State --------------
// Tabs shown inside the customization dialog, in display order: node coloring,
// node emphasis, edge highlighting, and layout regeneration.
const TABS = Object.freeze([
  Object.freeze({ id: "color", label: "Colora nodi" }),
  Object.freeze({ id: "emphasize", label: "Mostra nodi" }),
  Object.freeze({ id: "edges", label: "Mostra legami" }),
  Object.freeze({ id: "layout", label: "Rigenera" }),
]);

const activeTab = ref("color");

// --- Injections ---------

// --- Composables --------
// Own the open/closed state locally. `canClose` blocks a normal close while a
// regeneration is running; `snaPlotModalForceClose` bypasses that guard.
const plotModal = useDisclosure(false, {
  canClose: () => !props.snaPlotIsRegenerating,
});

// Force-close bypasses the guard: the parent calls it after a successful
// regeneration, where the `snaPlotIsRegenerating` prop may still read as `true` in the
// same tick the worker finishes.
const snaPlotModalForceClose = () => (plotModal.isOpen.value = false);

// --- Computed -----------

// --- Watchers -----------
// Start each open on the first tab, so a previous session's selection never
// leaks into a new dialog. Both tab drafts reset when their tabs remount.
watch(plotModal.isOpen, (isOpen) => {
  if (isOpen) {
    activeTab.value = "color";
  }
});

// Notify the parent when the dialog actually closes, so it can reset its
// transient error state. `isOpen` only flips to false after `canClose` passes,
// so this never fires for a blocked close.
watch(plotModal.isOpen, (isOpen, wasOpen) => {
  if (wasOpen && !isOpen) emit("sna-plot-close-modal");
});

// --- Lifecycle ----------

// --- Methods ------------
// Commit the emphasis, edge and color drafts and close. Annulla and the close
// button close without this, so they discard the drafts. The parent applies
// color over emphasis.
const showPlot = () => {
  emit("sna-plot-apply-emphasis", emphasisTab.value?.getDraft());
  emit("sna-plot-apply-edges", edgesTab.value?.getDraft() ?? { reciprocal: false, single: false });
  emit("sna-plot-apply-color", colorTab.value?.getDraft() ?? []);
  plotModal.close();
};

// Ask the parent to regenerate with the submitted layout settings. The dialog
// stays open while the worker runs, then is force-closed on success.
const regenerateLayout = (layoutConfig) => {
  emit("sna-plot-regenerate-layout", layoutConfig);
};

// --- Expose -------------
// Expose the open/close methods to the parent.
defineExpose({ snaPlotModalOpen: plotModal.open, snaPlotModalForceClose });
</script>

<template>
  <!-- Teleported to <body> so it escapes the fixed-height, overflow-hidden
         report page that would otherwise clip it. -->
  <Teleport to="body">
    <div
      v-if="plotModal.isOpen.value"
      class="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 print:hidden"
      @click.self="plotModal.close"
      role="dialog"
    >
      <div
        class="relative flex h-90 w-full max-w-lg flex-col overflow-hidden rounded-xl border border-line bg-canvas p-6 shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sna-customize-title"
      >
        <!-- ── Close: pinned to the top-right corner of the dialog ── -->
        <button
          type="button"
          class="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-line hover:text-ink disabled:opacity-50"
          aria-label="Chiudi"
          title="Chiudi"
          :disabled="snaPlotIsRegenerating"
          @click="plotModal.close"
        >
          <svg class="size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M4 4l8 8M12 4l-8 8"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
            />
          </svg>
        </button>

        <!-- ── Header: title ──────────────────────────────────────── -->
        <div class="pr-10">
          <h3 id="sna-customize-title" class="font-display text-lg font-bold text-ink">
            Personalizza il grafico
          </h3>
          <p class="mt-1.5 text-xs leading-snug text-muted">
            Colora i nodi, mostra una parte della rete o i suoi legami, oppure rigenera il grafico.
          </p>
        </div>

        <!-- ── Tabs ───────────────────────────────────────────────── -->
        <div
          role="tablist"
          aria-label="Sezioni di personalizzazione"
          class="mt-5 flex shrink-0 gap-1 overflow-x-auto border-b border-line"
        >
          <button
            v-for="tab in TABS"
            :key="tab.id"
            :id="`sna-tab-button-${tab.id}`"
            type="button"
            role="tab"
            :aria-selected="activeTab === tab.id"
            :aria-controls="`sna-tab-panel-${tab.id}`"
            class="-mb-px shrink-0 whitespace-nowrap border-b-2 px-2 py-1 text-xs font-medium transition-colors"
            :class="
              activeTab === tab.id
                ? 'border-ink text-ink'
                : 'border-transparent text-muted hover:text-ink'
            "
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- ── Color tab ──────────────────────────────────────────── -->
        <TabColor
          ref="colorTab"
          v-show="activeTab === 'color'"
          :tab-hidden="activeTab !== 'color'"
          :sna-plot-is-regenerating="snaPlotIsRegenerating"
          :sna-plot-node-info="snaPlotNodeInfo"
          :sna-plot-color-config="snaPlotConfig.color"
        />

        <!-- ── Emphasis tab ───────────────────────────────────────── -->
        <TabEmphasis
          ref="emphasisTab"
          v-show="activeTab === 'emphasize'"
          :tab-hidden="activeTab !== 'emphasize'"
          :sna-plot-is-regenerating="snaPlotIsRegenerating"
          :sna-plot-regeneration-error="snaPlotRegenerationError"
          :sna-plot-node-info="snaPlotNodeInfo"
          :sna-plot-emphasis-config="snaPlotConfig.emphasis"
        />

        <!-- ── Edges tab ─────────────────────────────────────────── -->
        <TabEdges
          ref="edgesTab"
          v-show="activeTab === 'edges'"
          :tab-hidden="activeTab !== 'edges'"
          :sna-plot-is-regenerating="snaPlotIsRegenerating"
          :sna-plot-edges-config="snaPlotConfig.edges"
        />

        <!-- ── Layout tab ─────────────────────────────────────────── -->
        <TabLayout
          v-show="activeTab === 'layout'"
          :tab-hidden="activeTab !== 'layout'"
          :sna-plot-is-regenerating="snaPlotIsRegenerating"
          :sna-plot-regeneration-error="snaPlotRegenerationError"
          :sna-plot-layout-config="snaPlotConfig.layout"
          @sna-plot-regenerate-layout="regenerateLayout"
          @sna-plot-close-modal="plotModal.close"
        />

        <!-- Shared by the emphasis, edges and color tabs. Layout keeps its own
             submit, since regenerating the layout is a different action. -->
        <div v-if="activeTab !== 'layout'" class="flex shrink-0 gap-3 pt-5">
          <BaseClickButton
            class="h-6 flex-1 px-2 py-0 text-xs leading-none"
            button-variant="outline"
            @click="plotModal.close"
          >
            Annulla
          </BaseClickButton>
          <BaseClickButton
            class="h-6 flex-1 px-2 py-0 text-xs leading-none"
            button-variant="solid"
            @click="showPlot"
          >
            Mostra grafico
          </BaseClickButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>
