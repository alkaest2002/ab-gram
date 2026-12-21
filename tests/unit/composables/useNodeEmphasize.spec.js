// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { describe, it, expect } from "vite-plus/test";
import { ref } from "vue";
import {
  cloneEmphasizeFilter,
  resolveEmphasizedNodes,
  useNodeEmphasize,
} from "@/composables/report/useNodeEmphasize";

const NODES = [
  { id: "a", hasMutualEdge: true, inDegree: 2 },
  { id: "b", hasMutualEdge: true, inDegree: 1 },
  { id: "c", hasMutualEdge: false, inDegree: 0 },
  { id: "d", hasMutualEdge: false, inDegree: 3 },
];

const makeNodeInfo = () => ref(NODES);
const makeFilter = () => ({ typeOfFilter: "all-on", filterValue: null });

describe("useNodeEmphasize", () => {
  it("starts with every node emphasized", () => {
    const e = useNodeEmphasize(makeNodeInfo());
    expect(e.emphasizeFilter.typeOfFilter).toBe("all-on");
    expect(e.emphasizeFilter.filterValue).toBe(null);
    expect(e.emphasizedNodes.value).toEqual(new Set(["a", "b", "c", "d"]));
  });

  it("setEmphasize replaces the filter and derives the emphasized nodes", () => {
    const e = useNodeEmphasize(makeNodeInfo());
    e.setEmphasize({ typeOfFilter: "custom", filterValue: ["b", "c"] });

    expect(e.emphasizeFilter.typeOfFilter).toBe("custom");
    expect(e.emphasizeFilter.filterValue).toEqual(["b", "c"]);
    expect(e.emphasizedNodes.value).toEqual(new Set(["b", "c"]));
  });
});

describe("resolveEmphasizedNodes", () => {
  it("all-on emphasizes every node", () => {
    expect(resolveEmphasizedNodes(NODES, makeFilter())).toEqual(new Set(["a", "b", "c", "d"]));
  });

  it("all-off emphasizes no nodes", () => {
    expect(resolveEmphasizedNodes(NODES, { typeOfFilter: "all-off", filterValue: null })).toEqual(
      new Set(),
    );
  });

  it("custom emphasizes the explicitly listed nodes", () => {
    expect(
      resolveEmphasizedNodes(NODES, { typeOfFilter: "custom", filterValue: ["a", "d"] }),
    ).toEqual(new Set(["a", "d"]));
  });
});

describe("cloneEmphasizeFilter", () => {
  it("copies the filter with a fresh array for custom", () => {
    const source = { typeOfFilter: "custom", filterValue: ["a", "b"] };
    const copy = cloneEmphasizeFilter(source);

    expect(copy).toEqual(source);
    expect(copy.filterValue).not.toBe(source.filterValue);
  });

  it("copies non-array filter values as-is", () => {
    expect(cloneEmphasizeFilter({ typeOfFilter: "all-off", filterValue: null })).toEqual({
      typeOfFilter: "all-off",
      filterValue: null,
    });
  });
});
