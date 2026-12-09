<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------

// --- Constants ----------
const sections = [
  { id: "titolare", label: "1 Chi gestisce il sito" },
  { id: "dati-trattati", label: "2 Quali dati vengono utilizzati" },
  { id: "base-giuridica", label: "3 Base giuridica" },
  {
    id: "servizi-terze-parti",
    label: "4 Servizi esterni",
    children: [
      { id: "cloudflare", label: "4.1 Cloudflare: distribuzione e sicurezza" },
      { id: "discord", label: "4.2 Discord: community" },
      { id: "stripe", label: "4.3 Stripe: donazioni" },
      { id: "jsdelivr", label: "4.4 jsDelivr: formule nella documentazione" },
      { id: "youtube", label: "4.5 YouTube: tutorial video" },
    ],
  },
  {
    id: "cookie",
    label: "5 Cookie",
    children: [
      { id: "cookie-ab-gram", label: "5.1 Sito AB-Gram" },
      { id: "cookie-cloudflare", label: "5.2 Cloudflare" },
      { id: "cookie-discord", label: "5.3 Discord" },
      { id: "cookie-jsdelivr", label: "5.4 jsDelivr" },
      { id: "cookie-stripe", label: "5.5 Stripe" },
      { id: "cookie-youtube", label: "5.6 YouTube" },
    ],
  },
  { id: "conservazione", label: "6 Per quanto tempo restano i dati" },
  { id: "diritti-interessato", label: "7 I tuoi diritti" },
  { id: "diritto-di-reclamo", label: "8 Come presentare un reclamo" },
  { id: "modifiche", label: "9 Aggiornamenti dell'informativa" },
];

// --- Props --------------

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
// Same-page anchor: scroll directly instead of routing. `scrollIntoView`
// respects the `scroll-mt-*` offset on headings.
function scrollToHeading(id, event) {
  event.preventDefault();
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
}

// --- Expose -------------
</script>

<template>
  <nav aria-label="Indice dell'informativa" class="text-sm text-muted select-none">
    <ul class="space-y-1">
      <li v-for="section in sections" :key="section.id" class="leading-normal">
        <!-- Leaf article: a plain link styled like a section title. -->
        <a
          v-if="!section.children"
          :href="`#${section.id}`"
          class="block rounded-md px-3 py-2 font-semibold text-ink transition-colors hover:bg-ink/5"
          @click="scrollToHeading(section.id, $event)"
        >
          {{ section.label }}
        </a>

        <!-- Branch article: collapsible, with a chevron and nested links. -->
        <details v-else class="group" open>
          <summary
            class="flex cursor-pointer list-none items-center justify-between rounded-md px-3 py-2 font-semibold text-ink transition-colors hover:bg-ink/5 [&::-webkit-details-marker]:hidden"
          >
            <span>{{ section.label }}</span>
            <svg
              class="size-4 shrink-0 transition-transform group-open:rotate-90"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="m9 6 6 6-6 6" />
            </svg>
          </summary>

          <ul class="mt-1 ml-3 space-y-0.5 border-l border-line pl-3">
            <li v-for="child in section.children" :key="child.id" class="text-xs">
              <a
                :href="`#${child.id}`"
                class="block rounded-md px-3 py-1.5 transition-colors hover:text-ink"
                @click="scrollToHeading(child.id, $event)"
              >
                {{ child.label }}
              </a>
            </li>
          </ul>
        </details>
      </li>
    </ul>
  </nav>
</template>
