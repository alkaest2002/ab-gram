<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { formatShare } from "@/analysis/common/statsHelpers";

// --- Constants ----------
// SNA structure categories, each paired with the short label used on the page.
const STRUCTURES_CONFIG = Object.freeze([
  Object.freeze({ id: "asymmetricDyads", label: "DYA" }),
  Object.freeze({ id: "symmetricDyads", label: "DYS" }),
  Object.freeze({ id: "cliques", label: "CLQ" }),
  Object.freeze({ id: "weakComponents", label: "WCC" }),
  Object.freeze({ id: "strongComponents", label: "SCC" }),
  Object.freeze({ id: "strongComponentsWithReciprocalEdges", label: "SCM" }),
  Object.freeze({ id: "louvainCommunities", label: "LVN" }),
  Object.freeze({ id: "leidenCommunities", label: "LDN" }),
  Object.freeze({ id: "quasiClosedStructures", label: "QCS" }),
  Object.freeze({ id: "closedStructures", label: "CS" }),
  Object.freeze({ id: "closedDyads", label: "CD" }),
]);

// --- Props --------------
const props = defineProps({
  // The id of the member these stats belong to, used to look up their row in
  // `memberInStructures`.
  memberId: { type: [String, Number], default: null },
  // `getSnaStructures` result for the choice ("likes") network, exposing
  // `memberInStructures`.
  likesStructures: { type: Object, default: () => ({}) },
});

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
// `memberInStructures` is keyed by member id and holds a `{ count, share }` per
// category: how many of that category's structures list the member (`count`)
// and that count's 0-1 share of the category (`share`).
const structureShares = (() => {
  const shares = props.likesStructures?.memberInStructures?.[props.memberId] ?? {};
  return STRUCTURES_CONFIG.map(({ id, label }) => {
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
        Strutture interne
      </h3>
    </header>
    <div class="grid grid-cols-6 gap-[1mm]">
      <span
        v-for="item in structureShares"
        :key="item.id"
        class="flex items-center justify-between rounded border border-line bg-canvas px-[1.25mm] py-[0.6mm]"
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
