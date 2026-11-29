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

it("lists quasi-closed then closed groups last, deduplicating within each section", async () => {
  const group = { structures: [["a", "b"]] };
  const text = await render({
    quasiClosedStructures: {
      cliques: group,
      strongComponents: { structures: [["b", "a"]] },
    },
    closedStructures: {
      symmetricDyads: group,
      leidenCommunities: { structures: [["b", "a"], ["c"]] },
    },
  });
  expect(text).toMatch(
    /Comunità di Leiden .*Strutture quasi chiuse 1 a · b Strutture chiuse 2 a · b c AB-Gram/,
  );
  expect(text).not.toContain("Clique chiuse");
});

it("shows empty states independently for missing sections", async () => {
  const groups = { cliques: { structures: [["a", "b"]] } };
  const empty = "0 nessuna struttura di questo tipo";
  expect(await render({ closedStructures: groups })).toContain(
    `Strutture quasi chiuse ${empty} Strutture chiuse 1 a · b`,
  );
  expect(await render({ quasiClosedStructures: groups })).toContain(
    `Strutture quasi chiuse 1 a · b Strutture chiuse ${empty}`,
  );
});
