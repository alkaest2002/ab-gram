<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { nextTick, onBeforeUnmount, onMounted, useTemplateRef, watch } from "vue";

import { useRoute } from "vue-router";

import MenuIcon from "@/components/ui/icons/MenuIcon.vue";

import { useDisclosure } from "@/composables/useDisclosure";

import DocsNavigationSidebar from "./DocsNavigationSidebar.vue";

// --- Constants ----------
// Matches Tailwind's `lg` breakpoint, where the inline sidebar takes over.
const desktopNavQuery = "(min-width: 64rem)";

// --- Props --------------

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------
const route = useRoute();

// --- Stores -------------

// --- TemplateRefs -------
const trigger = useTemplateRef("trigger");
const closeButton = useTemplateRef("closeButton");

// --- State --------------

// --- Injections ---------

// --- Composables --------
const docsNav = useDisclosure();

// --- Computed -----------

// --- Watchers -----------
// Choosing a page is the point of the dialog; close it once that choice lands.
watch(() => route.fullPath, docsNav.close);

watch(docsNav.isOpen, async (isOpen, wasOpen) => {
  await nextTick();
  if (isOpen) closeButton.value?.focus();
  // Only hand focus back after an actual close, not on the initial render.
  else if (wasOpen) trigger.value?.focus();
});

// --- Lifecycle ----------
// Once the inline sidebar is on screen, this overlay is no longer the navigation.
let desktopNav;

onMounted(() => {
  desktopNav = window.matchMedia(desktopNavQuery);
  desktopNav.addEventListener("change", closeOnDesktop);
});

onBeforeUnmount(() => {
  desktopNav?.removeEventListener("change", closeOnDesktop);
});

// --- Methods ------------
function closeOnDesktop(event) {
  if (event.matches) docsNav.close();
}

// A link click is a navigation. Close without waiting for the route watcher,
// so the overlay doesn't linger over the page that just opened.
function closeOnNavigate(event) {
  if (event.target.closest("a")) docsNav.close();
}

// --- Expose -------------
</script>

<template>
  <!-- Direct child of the content column, so it can stick under the header while that column scrolls. -->
  <button
    ref="trigger"
    type="button"
    class="sticky top-(--header-h) z-10 flex w-full items-center gap-2 border-b border-line p-3 text-sm font-semibold text-ink lg:hidden"
    :aria-expanded="docsNav.isOpen.value"
    aria-controls="docs-nav-dialog"
    aria-haspopup="dialog"
    @click="docsNav.open"
  >
    <!-- Blur lives on its own layer, same as the header, so sticky content scrolling underneath shows through. -->
    <span
      class="pointer-events-none absolute inset-0 -z-10 bg-canvas/85 backdrop-blur"
      aria-hidden="true"
    />
    <MenuIcon size="size-4" />
    Indice
  </button>

  <Teleport to="body">
    <div
      v-if="docsNav.isOpen.value"
      class="fixed inset-0 z-50 flex items-end justify-center bg-ink/25 backdrop-blur-sm sm:items-center sm:p-6"
      @click.self="docsNav.close"
    >
      <div
        id="docs-nav-dialog"
        class="animate-fade-in flex max-h-[min(32rem,calc(100dvh-1.5rem))] w-full max-w-md m-3 flex-col overflow-hidden rounded-2xl border border-line bg-canvas shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="docs-nav-title"
      >
        <!-- `min-h-0` lets this flex child shrink, so the list scrolls instead of overflowing. -->
        <div class="min-h-0 overflow-y-auto p-6 scrollbar-none" @click="closeOnNavigate">
          <DocsNavigationSidebar />
        </div>
      </div>
    </div>
  </Teleport>
</template>
