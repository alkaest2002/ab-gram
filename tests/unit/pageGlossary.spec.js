// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, it } from "vite-plus/test";
import PageGlossary from "@/components/views/report/report-generated/partials/reportDoc/pages/PageGlossary/PageGlossary.vue";

it("expands the closed-structure codes shown on the member page", async () => {
  const text = (await renderToString(h(PageGlossary)))
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");

  expect(text).toContain("CD Diadi chiuse (rete delle scelte)");
  expect(text).toContain("CS Strutture chiuse (rete delle scelte)");
  expect(text).toContain("QCS Strutture quasi chiuse (rete delle scelte)");
});
