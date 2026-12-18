<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { formatShare } from "@/analysis/common/statsHelpers";

// --- Constants ----------
// Relationship edge types T1..T6 (typeVII is intentionally omitted), each paired
// with the short label used on the page.
const EDGE_TYPES_CONFIG = Object.freeze([
  Object.freeze({ id: "typeI", label: "T1" }),
  Object.freeze({ id: "typeII", label: "T2" }),
  Object.freeze({ id: "typeIII", label: "T3" }),
  Object.freeze({ id: "typeIV", label: "T4" }),
  Object.freeze({ id: "typeV", label: "T5" }),
  Object.freeze({ id: "typeVI", label: "T6" }),
]);

// --- Props --------------
const props = defineProps({
  // The id of the member these stats belong to, used to look up their row in
  // `memberInEdges`.
  memberId: { type: [String, Number], default: null },
  // `getEdgeTypes` result, exposing `memberInEdges`.
  edgeTypes: { type: Object, default: () => ({}) },
});

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
// `memberInEdges` is keyed by member id and holds a `{ count, share }` per edge
// type: the count credited in that type (`count`) and its 0-1 share of the
// member's counts across all types (`share`).
const edgeShares = (() => {
  const shares = props.edgeTypes?.memberInEdges?.[props.memberId] ?? {};
  return EDGE_TYPES_CONFIG.map(({ id, label }) => {
    const value = shares[id] ?? {};
    return {
      id,
      label,
      count: Number(value.count ?? 0),
      share: Number(value.share ?? 0),
    };
  });
})();

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <section class="min-w-0">
    <header class="mb-[2mm] border-b border-line pb-[0.5mm]">
      <h3 class="font-mono text-report-body font-bold uppercase tracking-widest">
        Legami sociometrici
      </h3>
    </header>
    <div class="flex gap-[1mm]">
      <span
        v-for="item in edgeShares"
        :key="item.id"
        class="flex flex-1 items-center justify-between rounded border border-line bg-canvas px-[1.25mm] py-[0.6mm]"
      >
        <span class="font-mono text-report-body font-medium text-muted">{{ item.label }}</span>
        <span class="flex items-center gap-[1mm]">
          <span class="font-mono text-report-body font-semibold leading-none">{{
            item.count
          }}</span>
          <span class="font-mono text-report-caption leading-none text-muted">{{
            formatShare(item.share)
          }}</span>
        </span>
      </span>
    </div>
  </section>
</template>
