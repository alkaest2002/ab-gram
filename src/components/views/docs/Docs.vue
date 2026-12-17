<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { onBeforeUnmount, useTemplateRef, watch } from "vue";

import { onBeforeRouteUpdate, RouterView, useRoute } from "vue-router";

import AppTransitionContent from "@/components/ui/AppTransitionContent.vue";
import DocsNavigationSidebar from "./partials/DocsNavigationSidebar.vue";
import DocsNavigationModal from "./partials/DocsNavigationModal.vue";
import DocsPager from "./partials/DocsPager.vue";

import { usePrevNext } from "@/composables/docs/usePrevNext";
import { useMathjax } from "@/composables/docs/useMathjax";

// --- Constants ----------

// --- Props --------------

// --- Model --------------

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------
const route = useRoute();

// --- Stores -------------

// --- TemplateRefs -------
const articleRef = useTemplateRef("articleRef");

// --- State --------------

// --- Injections ---------

// --- Composables --------
const { prev, next } = usePrevNext();
const { typeset, clear } = useMathjax(articleRef);

// --- Computed -----------

// --- Watchers -----------
// Re-run MathJax whenever a different docs page (and its Markdown) renders.
watch(() => route.path, typeset);

// --- Lifecycle ----------
// Forget old math before the article content is swapped, so MathJax doesn't
// retain orphaned expressions (memory growth) and equation numbering resets.
onBeforeRouteUpdate(clear);

// Also release math when leaving the docs section entirely.
onBeforeUnmount(clear);

// --- Methods ------------

// --- Expose -------------
</script>

<template>
  <div>
    <DocsNavigationModal />
    <div class="page">
      <!-- Sidebar is hidden below `lg`; the modal covers that same range. -->
      <div class="flex w-full flex-col lg:flex-row gap-6">
        <aside class="hidden w-full shrink-0 lg:block lg:w-64">
          <DocsNavigationSidebar />
        </aside>

        <div class="min-w-0 flex-1">
          <article
            ref="articleRef"
            class="prose prose-neutral max-w-none prose-headings:scroll-mt-32 lg:prose-headings:scroll-mt-20 mb-18"
          >
            <h1>{{ route.meta.title }}</h1>
            <RouterView v-slot="{ Component }">
              <AppTransitionContent>
                <component :is="Component" />
              </AppTransitionContent>
            </RouterView>
          </article>

          <DocsPager :prev="prev" :next="next" />
        </div>
      </div>
    </div>
  </div>
</template>
