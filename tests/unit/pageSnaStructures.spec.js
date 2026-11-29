// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, it } from "vite-plus/test";
import PageSnaStructures from "@/components/views/report/reportDoc/pages/PageSnaStructures/PageSnaStructures.vue";

const render = async (structures) => {
  const html = await renderToString(h(PageSnaStructures, { typeOfSna: "likes", structures }));
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
};

it("lists closed groups last, showing only nodes once per distinct group", async () => {
  const group = { structures: [["a", "b"]] };
  const text = await render({
    closedStructures: {
      symmetricDyads: group,
      leidenCommunities: { structures: [["b", "a"], ["c"]] },
    },
  });
  expect(text).toMatch(/Comunità di Leiden .*Strutture chiuse 2 a · b c AB-Gram/);
  expect(text).not.toContain("Clique chiuse");
});

it("shows an empty final entry when closed structures are unavailable", async () => {
  expect(await render({})).toContain("Strutture chiuse 0 nessuna struttura di questo tipo");
});
