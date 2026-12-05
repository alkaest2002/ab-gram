<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------

// --- Props --------------
defineProps({
  // Row label shown beside the slotted value.
  label: { type: String, required: true },
});

// --- Model --------------

// --- Emits --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
</script>

<template>
  <tr class="align-baseline">
    <td
      class="py-[1.3mm] pr-[4mm] font-mono text-report-caption font-medium tracking-widest text-muted uppercase"
    >
      {{ label }}
    </td>
    <td class="py-[1.3mm] text-right">
      <slot />
    </td>
  </tr>
</template>
