// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, it } from "vite-plus/test";
import MemberStatsStructures from "@/components/views/report/report-generated/partials/reportDoc/pages/PageMemberMetrics/MemberStatsStructures.vue";

const render = async (likesStructures, memberId = "a") => {
  const html = await renderToString(h(MemberStatsStructures, { memberId, likesStructures }));
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
};

it("shows count and share for every structure category, including closed ones", async () => {
  const text = await render({
    memberInStructures: {
      a: {
        asymmetricDyads: { count: 2, share: 0.5 },
        cliques: { count: 1, share: 1 },
        quasiClosedStructures: { count: 1, share: 0.25 },
        closedStructures: { count: 1, share: 1 },
        closedDyads: { count: 1, share: 1 },
      },
    },
  });

  expect(text).toContain(
    "DYA 2 50% DYS NaN \u2014 CLQ 1 100% WCC NaN \u2014 SCC NaN \u2014 SCM NaN \u2014 LVN NaN \u2014 LDN NaN \u2014 QCS 1 25% CS 1 100% CD 1 100%",
  );
});

it("shows missing values when the member has no structure row", async () => {
  const text = await render({ memberInStructures: {} }, "missing");
  expect(text).toContain("QCS NaN \u2014 CS NaN \u2014 CD NaN \u2014");
});
