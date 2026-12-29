<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { RouterLink } from "vue-router";

import GithubIcon from "./icons/GithubIcon.vue";
import ShieldIcon from "./icons/ShieldIcon.vue";

// --- Constants ----------
const originYear = 2026;

// --- Props --------------

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
const currentYear = new Date().getFullYear();

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <footer class="mt-16 border-t border-line">
    <div
      class="flex flex-col gap-8 px-4 pt-4 sm:px-6 pb-10 sm:flex-row sm:items-start sm:justify-between"
    >
      <div class="space-y-3">
        <p class="text-xs">
          {{ originYear }} | {{ currentYear }} &copy; AB-Gram,
          <span class="font-muted">licenza open source MIT</span>
        </p>
      </div>

      <nav aria-label="Informazioni">
        <ul class="flex gap-6">
          <li class="leading-normal">
            <a
              href="https://github.com/alkaest2002/ab-gram"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
            >
              <GithubIcon fill-class="fill-current" stroke-class="stroke-none" />
              GitHub
            </a>
          </li>

          <li class="leading-normal">
            <RouterLink
              to="/privacy"
              class="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink cursor-pointer"
            >
              <ShieldIcon />
              GDPR | Privacy
            </RouterLink>
          </li>
        </ul>
      </nav>
    </div>
  </footer>
</template>
