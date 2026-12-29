<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { storeToRefs } from "pinia";

import AppCardDonate from "@/components/ui/AppCardDonate.vue";
import AppDiscordCard from "@/components/ui/AppDiscordCard.vue";
import { useAppStore } from "@/stores/app";

import packageJson from "../../../../package.json";

// --- Constants ----------
const REPOSITORIES = Object.freeze({
  vueRelated: Object.freeze({
    vue: "https://github.com/vuejs/core",
    "vue-router": "https://github.com/vuejs/router",
    pinia: "https://github.com/vuejs/pinia",
    "unplugin-vue-markdown": "https://github.com/unplugin/unplugin-vue-markdown",
  }),
  mathRelated: Object.freeze({
    mathjax: "https://github.com/mathjax/MathJax",
    "numpy-ts": "https://github.com/dupontcyborg/numpy-ts",
  }),
  graphologyRelated: Object.freeze({
    graphology: "https://github.com/graphology/graphology",
    "@alessandro-afloarei/graphology-communities-leiden":
      "https://github.com/alessandro-afloarei/graphology-communities-leiden",
    "graphology-communities-louvain": "https://github.com/graphology/graphology",
    "graphology-components": "https://github.com/graphology/graphology",
    "graphology-cores": "https://github.com/graphology/graphology",
    "graphology-layout": "https://github.com/graphology/graphology",
    "graphology-layout-forceatlas2": "https://github.com/graphology/graphology",
    "graphology-metrics": "https://github.com/graphology/graphology",
    "graphology-operators": "https://github.com/graphology/graphology",
  }),
});

// --- Props --------------

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------
const { version: appVersion } = storeToRefs(useAppStore());

// --- TemplateRefs -------

// --- State --------------
// Runtime dependencies, read from package.json so this page never drifts from
// the lockfile.
const stripRange = (version) => version.replace(/^[\^~]/, "");

// Public GitHub repositories for the runtime dependencies.

const orderedRepositories = new Map(Object.values(REPOSITORIES).flatMap(Object.entries));
const names = new Set([
  ...orderedRepositories.keys(),
  ...Object.keys(packageJson.dependencies ?? {}),
]);
const dependencies = [...names]
  .filter((name) => packageJson.dependencies?.[name])
  .map((name) => ({
    name,
    label: name.replace(/^@[^/]+\//, ""),
    version: stripRange(packageJson.dependencies[name]),
    repository: orderedRepositories.get(name),
  }));

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <div class="page">
    <section class="space-y-8">
      <header class="space-y-2">
        <p class="eyebrow">AB-Gram ver. {{ appVersion }}</p>
        <h1>Cosa si nasconde sotto il cofano?</h1>
      </header>

      <p class="mb-6">
        AB-Gram è un'applicazione web sviluppata dal
        <span class="font-bold">Dott. Pierpaolo Calanna, PhD</span> e dal
        <span class="font-bold">Dott. Gaetano Buonaiuto</span>, esperti in dinamiche di gruppo. Di
        seguito si riportano le librerie che fanno funzionare AB-Gram, dal calcolo delle metriche
        individuali e di gruppo, al rendering dei grafici.
      </p>

      <div class="card">
        <h2>Dipendenze</h2>
        <div class="mt-6 overflow-x-auto">
          <table class="w-full text-left">
            <caption class="sr-only">
              Librerie che fanno funzionare AB-Gram
            </caption>
            <thead>
              <tr class="border-b border-line">
                <th
                  scope="col"
                  class="py-2 pr-4 font-mono text-xs font-medium tracking-widest text-muted uppercase"
                >
                  Libreria
                </th>
                <th
                  scope="col"
                  class="py-2 pr-4 font-mono text-xs font-medium tracking-widest text-muted uppercase"
                >
                  Versione
                </th>
                <th
                  scope="col"
                  class="py-2 font-mono text-xs font-medium tracking-widest text-muted uppercase"
                >
                  Repository
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="pkg in dependencies"
                :key="pkg.name"
                class="border-b border-line last:border-0"
              >
                <td
                  class="py-2 pr-4 font-mono text-sm whitespace-nowrap text-ink"
                  :title="pkg.name"
                >
                  {{ pkg.label }}
                </td>
                <td class="py-2 pr-4 font-mono text-xs whitespace-nowrap text-muted">
                  {{ pkg.version }}
                </td>
                <td class="py-2">
                  <a
                    v-if="pkg.repository"
                    :href="pkg.repository"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="font-mono text-xs break-all text-accent transition-colors hover:text-ink"
                  >
                    {{ pkg.repository }}
                  </a>
                  <span v-else class="font-mono text-xs text-muted"> — </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="space-y-8">
      <div class="grid gap-8 sm:grid-cols-2">
        <AppDiscordCard />
        <AppCardDonate />
      </div>
    </section>
  </div>
</template>
