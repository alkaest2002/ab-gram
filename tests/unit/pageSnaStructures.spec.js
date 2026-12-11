// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, it } from "vite-plus/test";
import PageSnaStructures from "@/components/views/report/report-generated/partials/reportDoc/pages/PageSnaStructures/PageSnaStructures.vue";

const render = async (structures) => {
  const html = await renderToString(h(PageSnaStructures, { typeOfSna: "likes", structures }));
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
};

it("renders flat groups in the supplied order and lists closed dyads last", async () => {
  const text = await render({
    closedDyads: { structures: [["e", "f"]] },
    quasiClosedStructures: { structures: [["a", "b"]] },
    closedStructures: { structures: [["c"], ["b", "a"]] },
  });
  expect(text).toMatch(
    /LDN - Comunità di Leiden .*QCS - Strutture quasi chiuse 1 a · b CS - Strutture chiuse 2 c b · a CD - Diadi chiuse 1 e · f AB-Gram/,
  );
  expect(text).not.toContain("Clique chiuse");
});

it("shows empty states independently for missing sections", async () => {
  const groups = { structures: [["a", "b"]] };
  const empty = "0 nessuna struttura di questo tipo";
  expect(await render({ closedStructures: groups })).toContain(
    `QCS - Strutture quasi chiuse ${empty} CS - Strutture chiuse 1 a · b CD - Diadi chiuse ${empty}`,
  );
  expect(await render({ quasiClosedStructures: groups })).toContain(
    `QCS - Strutture quasi chiuse 1 a · b CS - Strutture chiuse ${empty} CD - Diadi chiuse ${empty}`,
  );
});
