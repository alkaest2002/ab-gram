// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { describe, it, expect } from "vite-plus/test";
import { ref } from "vue";
import {
  cloneColorizeFilter,
  resolveColorizedNodes,
  useNodeColorize,
} from "@/composables/report/useNodeColorize";

const NODES = [
  { id: "a", hasMutualEdge: true, inDegree: 2 },
  { id: "b", hasMutualEdge: true, inDegree: 1 },
  { id: "c", hasMutualEdge: false, inDegree: 0 },
  { id: "d", hasMutualEdge: false, inDegree: 3 },
];

const makeNodeInfo = () => ref(NODES);
const makeFilter = () => ({ typeOfFilter: "all-off", filterValue: null });

describe("useNodeColorize", () => {
  it("starts with no nodes colored", () => {
    const c = useNodeColorize(makeNodeInfo());
    expect(c.colorizeFilter.typeOfFilter).toBe("all-off");
    expect(c.colorizeFilter.filterValue).toBe(null);
    expect(c.colorizedNodes.value.size).toBe(0);
  });

  it("setColorize replaces the filter and derives the colored nodes", () => {
    const c = useNodeColorize(makeNodeInfo());
    c.setColorize({ typeOfFilter: "custom", filterValue: ["b", "c"] });

    expect(c.colorizeFilter.typeOfFilter).toBe("custom");
    expect(c.colorizeFilter.filterValue).toEqual(["b", "c"]);
    expect(c.colorizedNodes.value).toEqual(new Set(["b", "c"]));
  });
});

describe("resolveColorizedNodes", () => {
  it("all-off colors no nodes", () => {
    expect(resolveColorizedNodes(NODES, makeFilter())).toEqual(new Set());
  });

  it("all-on colors every node", () => {
    expect(resolveColorizedNodes(NODES, { typeOfFilter: "all-on", filterValue: null })).toEqual(
      new Set(["a", "b", "c", "d"]),
    );
  });

  it("custom colors the explicitly listed nodes", () => {
    expect(
      resolveColorizedNodes(NODES, { typeOfFilter: "custom", filterValue: ["a", "d"] }),
    ).toEqual(new Set(["a", "d"]));
  });
});

describe("cloneColorizeFilter", () => {
  it("copies the filter with a fresh array for custom", () => {
    const source = { typeOfFilter: "custom", filterValue: ["a", "b"] };
    const copy = cloneColorizeFilter(source);

    expect(copy).toEqual(source);
    expect(copy.filterValue).not.toBe(source.filterValue);
  });

  it("copies non-array filter values as-is", () => {
    expect(cloneColorizeFilter({ typeOfFilter: "all-on", filterValue: null })).toEqual({
      typeOfFilter: "all-on",
      filterValue: null,
    });
  });
});
