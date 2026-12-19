<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { computed, reactive, ref, useTemplateRef } from "vue";

import { useNodeEmphasis } from "@/composables/report/useNodeEmphasis";
import { usePlotRotation } from "@/composables/report/usePlotRotation";
import { useSnaPlotWorker } from "@/composables/report/useSnaPlotWorker";
import { useSvgHighlight } from "@/composables/report/useSvgHighlight";

import PlotModal from "./plotModal/PlotModal.vue";

// --- Constants ----------
// Per-type legend text for the directed and mutual edge glyphs.
const SNA_PLOT_CONFIG = Object.freeze({
  likes: Object.freeze({
    directed: "Scelta non reciproca",
    mutual: "Scelta reciproca",
  }),
  dislikes: Object.freeze({
    directed: "Rifiuto non reciproco",
    mutual: "Rifiuto reciproco",
  }),
});

// --- Props --------------
const props = defineProps({
  // Initial SVG markup for the network plot. GroupPlot owns a local copy so the
  // worker can swap it in place after a regeneration without writing straight
  // back to the report store.
  initialSvg: { type: String, default: "" },
  // Accent hue shared by the plot, legend swatches and arrow glyphs.
  accentColor: { type: String, default: "" },
  // Preference type, selects the per-type legend text below.
  typeOfSna: { type: String, default: "likes" },
  // Group members (`id`, `name`, `likes`, `dislikes`).
  members: { type: Array, default: () => [] },
  // Per-node metadata for the emphasis controls.
  nodeInfo: { type: Array, default: () => [] },
});

// --- Model --------------

// --- Emits --------------
const emit = defineEmits(["regenerate-sna-plot"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------
// Template ref for the SVG container, used by the emphasis composable.
const svgContainer = useTemplateRef("svgContainer");

// Template ref for the customization modal.
const customizeModal = useTemplateRef("customizeModal");

// --- State --------------
// The rendered SVG, owned locally so regeneration can swap it in place.
const svg = ref(props.initialSvg);

// Transient regeneration error.
const error = ref("");

// --- Injections ---------

// --- Composables --------
const nodeInfo = computed(() => props.nodeInfo);

// Single source of truth for the SVG configuration. The emphasis slice is
// owned by `useNodeEmphasis` (which also derives `dimmedNodes`); layout is a
// separate reactive slice. Layout defaults mirror the module-level defaults in
// `snaPlots.js` (SCALING_RATIO / GRAVITY).
const { emphasis, dimmedNodes, setState: setEmphasis } = useNodeEmphasis(nodeInfo);
const layout = reactive({ scalingRatio: 0.6, gravity: 1.1 });
// Node ids recolored warn. Empty means the plot keeps its generated colors.
const color = reactive({ nodeIds: [] });
const coloredNodes = computed(() => new Set(color.nodeIds));
// Which kinds of edge stay visible. Both off leaves every edge as generated;
// one on dims the other kind; both on highlights each kind, so nothing dims.
const edges = reactive({ reciprocal: false, single: false });
const edgeHighlight = computed(() => ({
  reciprocal: edges.reciprocal,
  single: edges.single,
}));
const config = reactive({ emphasis, layout, color, edges });

// Drives `.is-dimmed` class toggling on the injected SVG elements. The `svg`
// content is passed as a tracked dependency so the effect re-runs when
// `v-html` replaces the DOM after a worker regeneration.
useSvgHighlight(svgContainer, svg, coloredNodes, dimmedNodes, edgeHighlight);

// View-only rotation. Arrow keys turn whichever plot is on screen, and each
// instance keeps its own angle, so likes and dislikes stay independent.
const { plotRotationStyle } = usePlotRotation(svgContainer, svg);

const { isPlotRegenerating, regeneratePlot } = useSnaPlotWorker({
  onSuccess: (regeneratedSvg) => {
    const nextSvg = regeneratedSvg ?? svg.value;
    svg.value = nextSvg;

    // Bubbled up to `ReportGenerated`, which persists the regenerated plot
    // in the report store so it survives re-renders and print/export.
    emit("regenerate-sna-plot", {
      typeOfPreference: props.typeOfSna,
      accentColor: props.accentColor,
      svg: nextSvg,
    });
    customizeModal.value?.snaPlotModalForceClose();
  },
  onError: (message) => {
    error.value = message;
  },
});

// --- Computed -----------
const legend = computed(() => SNA_PLOT_CONFIG[props.typeOfSna] ?? SNA_PLOT_CONFIG.likes);

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function openModal() {
  error.value = "";
  customizeModal.value?.snaPlotModalOpen();
}

function handleModalClose() {
  error.value = "";
}

// Apply an emphasis snapshot from the modal. No worker is involved: emphasis
// only flips the `.is-dimmed` classes via `useSvgHighlight`.
function applyEmphasis(changesToEmphasis) {
  setEmphasis(changesToEmphasis);
}

// Apply the colored-node snapshot from the modal. Like emphasis, this only
// flips classes on the injected SVG; the worker is not involved.
function applyColor(nodeIds) {
  color.nodeIds = [...nodeIds];
}

// Apply the edge-highlight snapshot from the modal. Like emphasis, this only
// flips classes on the injected SVG; the worker is not involved.
function applyEdges(highlight) {
  edges.reciprocal = highlight?.reciprocal === true;
  edges.single = highlight?.single === true;
}

// Apply the layout snapshot from the modal and rebuild the plot off the main
// thread with the new ForceAtlas2 settings.
function regenerateLayout(changes) {
  const settings = {
    scalingRatio: Number(changes.scalingRatio),
    gravity: Number(changes.gravity),
  };

  if (!Number.isFinite(settings.scalingRatio) || !Number.isFinite(settings.gravity)) {
    error.value = "Inserisci valori numerici validi.";
    return;
  }

  error.value = "";
  layout.scalingRatio = settings.scalingRatio;
  layout.gravity = settings.gravity;

  regeneratePlot({
    members: props.members,
    accentColor: props.accentColor,
    typeOfSna: props.typeOfSna,
    settings,
  });
}

// --- Expose -------------
</script>

<template>
  <div class="sna-plot border-b border-line pb-1">
    <div
      ref="svgContainer"
      class="plot-svg relative"
      role="group"
      aria-label="Grafico della rete"
      aria-keyshortcuts="ArrowLeft ArrowRight"
      :style="plotRotationStyle"
    >
      <div class="h-full w-full" v-html="svg"></div>
      <button
        type="button"
        tabindex="-1"
        class="absolute bottom-2 right-2 z-10 flex h-5 w-5 items-center justify-center rounded-full border border-line bg-canvas/90 text-sm leading-none text-muted shadow-sm transition-colors hover:text-ink print:hidden"
        aria-label="Personalizza il grafico"
        title="Personalizza il grafico"
        @click="openModal"
      >
        +
      </button>
    </div>
    <div class="plot-legend">
      <div class="flex flex-wrap gap-x-[5mm] gap-y-[1mm]">
        <span class="inline-flex items-center gap-[1.5mm]">
          <span
            class="inline-block h-[2.5mm] w-[2.5mm] rounded-full"
            :style="{ backgroundColor: accentColor }"
          ></span>
          <span class="font-mono text-report-caption text-muted">Membro</span>
        </span>
        <span class="inline-flex items-center gap-[1.5mm]">
          <svg class="h-auto w-[4.5mm]" viewBox="0 0 22 12" aria-hidden="true">
            <line x1="1" y1="6" x2="15" y2="6" :stroke="accentColor" stroke-width="1" />
            <polyline
              points="11,1.5 16,6 11,10.5"
              fill="none"
              :stroke="accentColor"
              stroke-width="1"
            />
          </svg>
          <span class="font-mono text-report-caption text-muted">{{ legend.directed }}</span>
        </span>
        <span class="inline-flex items-center gap-[1.5mm]">
          <span
            class="inline-block h-[1mm] w-[4.5mm] rounded-full"
            :style="{ backgroundColor: accentColor }"
          ></span>
          <span class="font-mono text-report-caption text-muted">{{ legend.mutual }}</span>
        </span>
        <span class="inline-flex items-center gap-[1.5mm]">
          <span class="inline-block h-[2.5mm] w-[2.5mm] rounded-full bg-ink"></span>
          <span class="font-mono text-report-caption text-muted">Membro isolato</span>
        </span>
      </div>
    </div>
  </div>

  <!-- Customization modal: teleported to <body> by the component so it escapes
       the fixed-height, overflow-hidden report page. -->
  <PlotModal
    ref="customizeModal"
    :sna-plot-is-regenerating="isPlotRegenerating"
    :sna-plot-regeneration-error="error"
    :sna-plot-node-info="nodeInfo"
    :sna-plot-config="config"
    @sna-plot-close-modal="handleModalClose"
    @sna-plot-apply-emphasis="applyEmphasis"
    @sna-plot-apply-edges="applyEdges"
    @sna-plot-apply-color="applyColor"
    @sna-plot-regenerate-layout="regenerateLayout"
  />
</template>

<style scoped>
/* Plot band: 60% of the content cell. */
.sna-plot {
  flex: 0 0 60%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

/* The SVG fills the plot band minus the thin legend strip. */
.plot-svg {
  flex: 1 1 0;
  min-height: 0;
  overflow: hidden;
  --sna-plot-rotation: 0deg;
  /* Short enough that a held arrow tracks the key repeat instead of lagging. */
  transition: --sna-plot-rotation 80ms linear;
}
.plot-legend {
  flex: 0 0 6mm;
  display: flex;
  align-items: center;
}

/* The SVG is injected via v-html, so it has no scoped attribute; :deep reaches
   it from the .plot-svg wrapper. It keeps its size while it turns. Anything
   that swings outside the band is clipped by `overflow: hidden` above. */
.plot-svg :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
  transform: rotate(var(--sna-plot-rotation));
  transform-origin: center;
}

/* Labels are kept upright by an SVG `transform` attribute (see
   `usePlotRotation`). A CSS counter-rotation is not used: Safari resolves its
   origin against the viewport and the glyphs leave their circles. */

@media (prefers-reduced-motion: reduce) {
  .plot-svg {
    transition: none;
  }
}

/* Colored nodes and their edges. Dimmed rules come after these, so a node that
   is both colored and dimmed stays dimmed. Arrowheads swap to the warn marker
   in `useSvgHighlight`, not here. */
.plot-svg :deep(circle.is-colored) {
  fill: var(--color-warn);
  stroke: var(--color-warn);
}
.plot-svg :deep(line.is-colored) {
  stroke: var(--color-warn);
  opacity: 1;
}
.plot-svg :deep(text.is-colored) {
  fill: var(--color-canvas);
}

/* De-emphasized (dimmed) nodes and edges: the `.is-dimmed` class is toggled by
   the `useSvgHighlight` composable. Circles get a light gray and labels switch
   from white to ink. Edges are hidden here (`opacity: 0`); arrowheads are made
   transparent by swapping `marker-end` in that composable, not by this rule. */
.plot-svg :deep(circle.is-dimmed) {
  fill: var(--color-line);
  stroke: var(--color-line);
  stroke-width: 1;
}
.plot-svg :deep(line.is-dimmed) {
  opacity: 0;
}
.plot-svg :deep(text.is-dimmed) {
  fill: var(--color-ink);
}

/* Coloring wins over dimming for the node itself: the circle keeps the warn
   fill, and the label stays canvas so it remains readable on that fill. */
.plot-svg :deep(circle.is-dimmed.is-colored) {
  fill: var(--color-warn);
  stroke: var(--color-warn);
}
.plot-svg :deep(text.is-dimmed.is-colored) {
  fill: var(--color-canvas);
}
</style>

<style>
/* Registered so each degree step interpolates as an angle. Scoped CSS cannot
   own @property. */
@property --sna-plot-rotation {
  syntax: "<angle>";
  inherits: true;
  initial-value: 0deg;
}
</style>
