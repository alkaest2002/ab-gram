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
  <!-- `h-px` is the share unit: the table is full height, so the leftover
       band is split equally across these rows. -->
  <tr class="h-px align-middle">
    <td
      class="pr-[4mm] font-mono text-report-caption font-medium tracking-widest text-muted uppercase"
    >
      {{ label }}
    </td>
    <td class="text-right">
      <slot />
    </td>
  </tr>
</template>
