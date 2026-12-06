<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import SnaGroupTabularRow from "./SnaGroupTabularRow.vue";

// --- Constants ----------
const directions = { OutDegree: "Legami uscenti", InDegree: "Legami entranti" };

// --- Props --------------
defineProps({
  // Group-level metrics used for the degree distribution.
  metrics: { type: Object, required: true },
});

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>
<template>
  <tbody>
    <SnaGroupTabularRow v-for="(label, degree) in directions" :key="degree" :label="label">
      <table class="boxplot">
        <thead>
          <tr>
            <th>min</th>
            <th>q1</th>
            <th>med</th>
            <th>q3</th>
            <th>max</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{{ metrics["min" + degree] ?? 0 }}</td>
            <td>{{ Math.round(metrics["Q1" + degree] ?? 0) }}</td>
            <td>{{ metrics["median" + degree] ?? 0 }}</td>
            <td>{{ Math.round(metrics["Q3" + degree] ?? 0) }}</td>
            <td>{{ metrics["max" + degree] ?? 0 }}</td>
          </tr>
        </tbody>
      </table>
    </SnaGroupTabularRow>
  </tbody>
</template>

<style scoped>
/* Table-like five-number summary: a wide (horizontal) header/value table with
   no graphical marks — just labelled columns for min, Q1, median, Q3 and max. */
.boxplot {
  display: inline-table;
  border-collapse: collapse;
  vertical-align: baseline;
}
.boxplot th {
  padding: 0 1.6mm 0.6mm;
  border-bottom: 1px solid var(--color-line);
  font-family: var(--font-mono);
  font-size: var(--text-report-micro);
  font-weight: 500;
  letter-spacing: var(--tracking-widest);
  text-transform: uppercase;
  color: var(--color-muted);
  text-align: center;
  white-space: nowrap;
}
.boxplot td {
  padding: 0.6mm 1.6mm 0;
  font-family: var(--font-display);
  font-size: var(--text-report-body);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  color: var(--color-ink);
  text-align: center;
  white-space: nowrap;
}
</style>
