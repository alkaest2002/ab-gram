// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { expect, it } from "vite-plus/test";
import {
  formatValue,
  rawScoreById,
  readMemberIndex,
  readMetricIndex,
} from "@/analysis/common/statsHelpers";
import snaMetrics from "../../fixtures/snaMetrics.json";

it.each([
  ["A", 0],
  ["F", 5],
  ["K", 10],
  ["L", -1],
])("reads the member row for %s", (id, expected) => {
  expect(readMemberIndex(snaMetrics, id)).toBe(expected);
});

it.each([
  ["inDegreeCentrality", 0],
  ["PageRank", 3],
  ["proximityToCentralNodes", 12],
  ["pageRank", -1],
])("reads the metric column for %s", (id, expected) => {
  expect(readMetricIndex(snaMetrics, id)).toBe(expected);
});

it("reads a raw score by member and metric ID", () => {
  expect(rawScoreById(snaMetrics, "F", "PageRank")).toBe(snaMetrics.rawValuesById[5][3]);
  expect(rawScoreById(snaMetrics, "missing", "PageRank")).toBeNaN();
  expect(rawScoreById(snaMetrics, "F", "missing")).toBeNaN();
});

it.each([
  [0.2564, ".256"],
  [-0.25, "-.25"],
  [0, "0"],
  [0.0001, "0"],
  [0.9999, "1"],
  [10.25, "10.25"],
  [NaN, "—"],
])("formats %s as %s", (value, expected) => {
  expect(formatValue(value)).toBe(expected);
});
