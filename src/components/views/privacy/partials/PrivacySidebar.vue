<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------

// --- Constants ----------
const SECTIONS = Object.freeze([
  Object.freeze({ id: "titolare", label: "1 Chi gestisce il sito" }),
  Object.freeze({ id: "dati-trattati", label: "2 Quali dati vengono utilizzati" }),
  Object.freeze({ id: "base-giuridica", label: "3 Base giuridica" }),
  Object.freeze({
    id: "servizi-terze-parti",
    label: "4 Servizi esterni",
    children: Object.freeze([
      Object.freeze({ id: "cloudflare", label: "4.1 Cloudflare: distribuzione e sicurezza" }),
      Object.freeze({ id: "discord", label: "4.2 Discord: community" }),
      Object.freeze({ id: "stripe", label: "4.3 Stripe: donazioni" }),
      Object.freeze({ id: "jsdelivr", label: "4.4 jsDelivr: formule nella documentazione" }),
      Object.freeze({ id: "youtube", label: "4.5 YouTube: tutorial video" }),
    ]),
  }),
  Object.freeze({
    id: "cookie",
    label: "5 Cookie",
    children: Object.freeze([
      Object.freeze({ id: "cookie-ab-gram", label: "5.1 Sito AB-Gram" }),
      Object.freeze({ id: "cookie-cloudflare", label: "5.2 Cloudflare" }),
      Object.freeze({ id: "cookie-discord", label: "5.3 Discord" }),
      Object.freeze({ id: "cookie-jsdelivr", label: "5.4 jsDelivr" }),
      Object.freeze({ id: "cookie-stripe", label: "5.5 Stripe" }),
      Object.freeze({ id: "cookie-youtube", label: "5.6 YouTube" }),
    ]),
  }),
  Object.freeze({ id: "conservazione", label: "6 Per quanto tempo restano i dati" }),
  Object.freeze({ id: "diritti-interessato", label: "7 I tuoi diritti" }),
  Object.freeze({ id: "diritto-di-reclamo", label: "8 Come presentare un reclamo" }),
  Object.freeze({ id: "modifiche", label: "9 Aggiornamenti dell'informativa" }),
]);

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
    <ul class="space-y-2.5">
      <li v-for="section in SECTIONS" :key="section.id" class="leading-normal">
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

          <ul class="mt-1 ml-3 space-y-1.5">
            <li v-for="child in section.children" :key="child.id" class="text-xs">
              <a
                :href="`#${child.id}`"
                class="block rounded-md transition-colors hover:text-ink"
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
