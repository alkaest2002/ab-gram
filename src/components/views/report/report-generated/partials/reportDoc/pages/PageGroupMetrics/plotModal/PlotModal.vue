<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { reactive, ref, watch } from "vue";

import BaseClickButton from "@/components/ui/BaseClickButton.vue";
import { cloneEdgeSelectFilter } from "@/composables/report/useEdgeSelector";
import { cloneColorizeFilter } from "@/composables/report/useNodeColorize";
import { cloneEmphasizeFilter } from "@/composables/report/useNodeEmphasize";
import { useDisclosure } from "@/composables/useDisclosure";

import TabColor from "./TabColor.vue";
import TabEdges from "./TabEdges.vue";
import TabEmphasis from "./TabEmphasis.vue";
import TabLayout from "./TabLayout.vue";

// --- Constants ----------
// Tabs shown inside the customization dialog, in display order: node coloring,
// node emphasis, edge highlighting, and layout regeneration.
const TABS = Object.freeze([
  Object.freeze({ id: "color", label: "Colora nodi" }),
  Object.freeze({ id: "emphasize", label: "Mostra nodi" }),
  Object.freeze({ id: "edges", label: "Mostra legami" }),
  Object.freeze({ id: "layout", label: "Rigenera" }),
]);

// --- Props --------------
const props = defineProps({
  // Whether a regeneration is running: disables the form while the plot is
  // being rebuilt off the main thread.
  isRegenerating: { type: Boolean, default: false },
  // Message shown when the last plot regeneration failed.
  regenerationError: { type: String, default: "" },
  // Per-node metadata for the emphasis and color controls.
  nodeInfo: { type: Array, default: () => [] },
  // Current SVG configuration snapshot, owned by GroupPlot.
  config: {
    type: Object,
    default: () => ({
      emphasize: { typeOfFilter: "all-on", filterValue: null },
      layout: { scalingRatio: 0.6, gravity: 1.1 },
      colorize: { typeOfFilter: "all-off", filterValue: null },
      edges: { typeOfFilter: "all-on", filterValue: null },
    }),
  },
});

// --- Model --------------

// --- Emits --------------
const emit = defineEmits(["close", "apply", "regenerate"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
const activeTab = ref("color");

// Uncommitted copy of the plot config. Tabs edit it in place. It is reseeded
// from `config` on every open, so Annulla discards the previous session, and
// only Mostra grafico / Rigenera copies it back to the parent.
const draft = reactive(snapshot(props.config));

// --- Injections ---------

// --- Composables --------
// Own the open/closed state locally. `canClose` blocks a normal close while a
// regeneration is running; `forceClose` bypasses that guard.
const plotModal = useDisclosure(false, {
  canClose: () => !props.isRegenerating,
});

// Force-close bypasses the guard: the parent calls it after a successful
// regeneration, where the `isRegenerating` prop may still read as `true` in the
// same tick the worker finishes.
const forceClose = () => (plotModal.isOpen.value = false);

// --- Computed -----------

// --- Watchers -----------
// Start each open on the first tab and from the committed config, so a previous
// session never leaks into a new dialog. Closing notifies the parent so it can
// clear its transient error. `isOpen` only flips to false after `canClose`
// passes (or via `forceClose`), so this never fires for a blocked close.
watch(plotModal.isOpen, (isOpen, wasOpen) => {
  if (isOpen) {
    resetDraft();
    activeTab.value = "color";
    return;
  }
  if (wasOpen) emit("close");
});

// --- Lifecycle ----------

// --- Methods ------------
function finiteOr(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

/**
 * Plain copy of the committed config, safe for the dialog to keep mutating.
 *
 * @param {object} config
 * @returns {{
 *   emphasize: import("@/composables/report/useNodeEmphasize").EmphasizeFilterState,
 *   edges: import("@/composables/report/useEdgeSelector").EdgeSelectFilterState,
 *   colorize: import("@/composables/report/useNodeColorize").ColorizeFilterState,
 *   layout: { scalingRatio: number, gravity: number },
 * }}
 */
function snapshot(config) {
  const emphasize = config?.emphasize ?? { typeOfFilter: "all-on", filterValue: null };
  const colorize = config?.colorize ?? { typeOfFilter: "all-off", filterValue: null };
  const edges = config?.edges ?? { typeOfFilter: "all-on", filterValue: null };
  const layout = config?.layout ?? {};
  return {
    emphasize: cloneEmphasizeFilter(emphasize),
    colorize: cloneColorizeFilter(colorize),
    edges: cloneEdgeSelectFilter(edges),
    layout: {
      scalingRatio: finiteOr(layout.scalingRatio, 0.6),
      gravity: finiteOr(layout.gravity, 1.1),
    },
  };
}

// Replace the draft fields in place. The tabs hold these same objects through
// `v-model`, so swapping the objects themselves would detach those bindings.
function resetDraft() {
  const next = snapshot(props.config);
  Object.assign(draft.emphasize, next.emphasize);
  Object.assign(draft.edges, next.edges);
  Object.assign(draft.colorize, next.colorize);
  Object.assign(draft.layout, next.layout);
}

// Commit the emphasis, edge and color drafts and close. Annulla and the close
// button close without this, so they discard the drafts. Layout is a separate
// action and is not included.
function showPlot() {
  emit("apply", {
    emphasize: cloneEmphasizeFilter(draft.emphasize),
    edges: cloneEdgeSelectFilter(draft.edges),
    colorize: cloneColorizeFilter(draft.colorize),
  });
  plotModal.close();
}

// Ask the parent to regenerate with the submitted layout settings. The dialog
// stays open while the worker runs, then is force-closed on success.
function regenerate() {
  emit("regenerate", { scalingRatio: draft.layout.scalingRatio, gravity: draft.layout.gravity });
}

// --- Expose -------------
// Expose the open/close methods to the parent.
defineExpose({ open: plotModal.open, forceClose });
</script>

<template>
  <!-- Teleported to <body> so it escapes the fixed-height, overflow-hidden
         report page that would otherwise clip it. -->
  <Teleport to="body">
    <div
      v-if="plotModal.isOpen.value"
      class="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 print:hidden"
      @click.self="plotModal.close"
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
          :disabled="isRegenerating"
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
          v-show="activeTab === 'color'"
          v-model="draft.colorize"
          :tab-hidden="activeTab !== 'color'"
          :is-regenerating="isRegenerating"
          :node-info="nodeInfo"
        />

        <!-- ── Emphasis tab ───────────────────────────────────────── -->
        <TabEmphasis
          v-show="activeTab === 'emphasize'"
          v-model="draft.emphasize"
          :tab-hidden="activeTab !== 'emphasize'"
          :is-regenerating="isRegenerating"
          :node-info="nodeInfo"
        />

        <!-- ── Edges tab ─────────────────────────────────────────── -->
        <TabEdges
          v-show="activeTab === 'edges'"
          v-model="draft.edges"
          :tab-hidden="activeTab !== 'edges'"
          :is-regenerating="isRegenerating"
        />

        <!-- ── Layout tab ─────────────────────────────────────────── -->
        <TabLayout
          v-show="activeTab === 'layout'"
          v-model="draft.layout"
          :tab-hidden="activeTab !== 'layout'"
          :is-regenerating="isRegenerating"
          @regenerate="regenerate"
        />

        <!-- Shared by every tab. Layout submits its own form (so Enter in an
             input still regenerates); the other tabs commit the display drafts. -->
        <p v-if="regenerationError" class="mt-2 shrink-0 text-xs text-reject">
          {{ regenerationError }}
        </p>
        <div class="flex shrink-0 gap-3 pt-5">
          <BaseClickButton
            class="h-6 flex-1 px-2 py-0 text-xs leading-none"
            button-variant="outline"
            @click="plotModal.close"
          >
            Annulla
          </BaseClickButton>
          <BaseClickButton
            v-if="activeTab !== 'layout'"
            class="h-6 flex-1 px-2 py-0 text-xs leading-none"
            button-variant="solid"
            @click="showPlot"
          >
            Mostra grafico
          </BaseClickButton>
          <BaseClickButton
            v-else
            class="h-6 flex-1 px-2 py-0 text-xs leading-none"
            type="submit"
            form="sna-tab-panel-layout"
            button-variant="solid"
          >
            Rigenera grafico
          </BaseClickButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>
