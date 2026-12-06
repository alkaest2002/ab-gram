<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------

// --- Constants ----------

// --- Props --------------
defineProps({
  // Row label shown beside the slotted value.
  label: { type: String, required: true },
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
