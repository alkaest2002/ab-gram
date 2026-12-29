<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { watch } from "vue";

import { RouterLink, useRoute } from "vue-router";

import { useDisclosure } from "@/composables/useDisclosure";
import { useNavItems } from "@/composables/useNavItems";

import AppLogo from "./AppLogo.vue";
import MenuIcon from "./icons/MenuIcon.vue";
import NavAboutIcon from "./icons/NavAboutIcon.vue";
import NavAppIcon from "./icons/NavAppIcon.vue";
import NavDocsIcon from "./icons/NavDocsIcon.vue";

// --- Constants ----------
// Each menu entry maps to its icon (see src/components/ui/icons/).
const NAV_ICONS = Object.freeze({
  group: NavAppIcon,
  docs: NavDocsIcon,
  about: NavAboutIcon,
});

// --- Props --------------

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------
const route = useRoute();

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------

// --- Injections ---------

// --- Composables --------
const navMenu = useDisclosure();
const { navItems } = useNavItems("header");

// --- Computed -----------

// --- Watchers -----------
// Navigating closes the collapsed menu.
watch(() => route.fullPath, navMenu.close);

// --- Lifecycle ----------

// --- Methods ------------
// A header item is active on its own route and on any child route.
const isActive = (path) => route.path === path || route.path.startsWith(`${path}/`);

// --- Expose -------------
</script>

<template>
  <header class="sticky top-0 z-20 border-b border-line">
    <div
      class="pointer-events-none absolute inset-0 -z-10 bg-canvas/85 backdrop-blur"
      aria-hidden="true"
    />

    <div class="flex h-(--header-h) items-center justify-between px-4 sm:px-6">
      <AppLogo />

      <button
        type="button"
        class="relative z-50 rounded-md p-2 text-ink transition-colors hover:bg-ink/5 sm:hidden"
        :aria-expanded="navMenu.isOpen.value"
        aria-controls="main-nav"
        :aria-label="navMenu.isOpen.value ? 'Chiudi il menu' : 'Apri il menu'"
        @click="navMenu.toggle"
      >
        <MenuIcon :open="navMenu.isOpen.value" />
      </button>

      <nav
        id="main-nav"
        class="invisible fixed inset-x-3 top-(--header-h) z-40 origin-top overflow-y-auto rounded-2xl border border-line bg-canvas/95 p-2 opacity-0 backdrop-blur-md transition-[opacity,translate,scale] duration-200 ease-out max-h-[calc(100dvh-var(--header-h)-0.75rem)] [box-shadow:0_18px_40px_-18px_color-mix(in_oklab,var(--color-ink)_35%,transparent)] -translate-y-2 scale-[0.98] data-[open=true]:visible data-[open=true]:translate-y-0 data-[open=true]:scale-100 data-[open=true]:opacity-100 sm:static sm:inset-auto sm:z-auto sm:w-auto sm:max-h-none sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:opacity-100 sm:shadow-none sm:backdrop-blur-none sm:visible sm:translate-y-0 sm:scale-100"
        :data-open="navMenu.isOpen.value"
        aria-label="Navigazione principale"
      >
        <ul class="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-1">
          <li v-for="item in navItems" :key="item.path" class="leading-normal">
            <RouterLink
              :to="item.path"
              class="inline-flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-sm font-semibold transition-colors hover:text-ink sm:w-auto"
              :class="isActive(item.path) ? 'text-accent' : 'text-muted'"
              :aria-current="isActive(item.path) ? 'page' : undefined"
            >
              <component :is="NAV_ICONS[item.name]" size="size-4" />
              <span>{{ item.meta.title }}</span>
            </RouterLink>
          </li>
        </ul>
      </nav>
    </div>

    <!-- Clickable backdrop: closes the panel when tapped outside. -->
    <div
      class="invisible fixed inset-0 z-30 bg-ink/25 opacity-0 backdrop-blur-sm transition-opacity duration-200 sm:hidden data-[open=true]:visible data-[open=true]:opacity-100"
      :data-open="navMenu.isOpen.value"
      aria-hidden="true"
      @click="navMenu.close"
    />
  </header>
</template>
