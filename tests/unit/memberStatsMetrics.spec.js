// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, it } from "vite-plus/test";
import MemberStatsMetrics from "@/components/views/report/report-generated/partials/reportDoc/pages/PageMemberMetrics/MemberStatsMetrics.vue";

it("displays the member's core number under CN", async () => {
  const html = await renderToString(
    h(MemberStatsMetrics, {
      memberId: "a",
      snaMetrics: { ids: ["a"], metrics: ["coreNumber"], rawValuesById: [[3]] },
    }),
  );
  expect(html.replace(/<[^>]+>/g, " ")).toMatch(/\bCN\s+3\b/);
});

it.each([
  ["a", /\bLC\s+\.5\s+1\s+1\b/],
  ["b", /\bLC\s+—\s+—\s+1\b/],
])("displays local clustering and its rank for member %s", async (memberId, expected) => {
  const html = await renderToString(
    h(MemberStatsMetrics, {
      memberId,
      snaMetrics: {
        ids: ["a", "b"],
        metrics: ["localClustering"],
        rawValuesById: [[0.5], [NaN]],
        rankedValuesById: [[1], [NaN]],
        rankedValuesByMetric: [[1, NaN]],
      },
    }),
  );
  expect(html.replace(/<[^>]+>/g, " ")).toMatch(expected);
});

it.each([
  ["a", /\bCT\s+\.5\s+1\s+2\b/],
  ["c", /\bCT\s+—\s+—\s+2\b/],
])("displays Burt constraint and its rank for member %s", async (memberId, expected) => {
  const html = await renderToString(
    h(MemberStatsMetrics, {
      memberId,
      snaMetrics: {
        ids: ["a", "b", "c"],
        metrics: ["burtConstraint"],
        rawValuesById: [[0.5], [1], [NaN]],
        rankedValuesById: [[1], [2], [NaN]],
        rankedValuesByMetric: [[1, 2, NaN]],
      },
    }),
  );
  expect(html.replace(/<[^>]+>/g, " ")).toMatch(expected);
});
