// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { describe, it, expect } from "vite-plus/test";
import {
  cloneEdgeSelectorFilter,
  resolveSelectedEdges,
  useEdgeSelector,
} from "@/composables/report/useEdgeSelector";

const makeFilter = () => ({ typeOfFilter: "all-on", filterValue: null });

describe("useEdgeSelector", () => {
  it("starts with both edge kinds visible", () => {
    const edges = useEdgeSelector();
    expect(edges.edgeSelectorFilter.typeOfFilter).toBe("all-on");
    expect(edges.edgeSelectorFilter.filterValue).toBe(null);
    expect(edges.selectedEdges.value).toEqual(new Set(["reciprocal", "single"]));
  });

  it("setEdgeSelector replaces the filter and derives the visible kinds", () => {
    const edges = useEdgeSelector();
    edges.setEdgeSelector({ typeOfFilter: "custom", filterValue: ["reciprocal"] });

    expect(edges.edgeSelectorFilter.typeOfFilter).toBe("custom");
    expect(edges.edgeSelectorFilter.filterValue).toEqual(["reciprocal"]);
    expect(edges.selectedEdges.value).toEqual(new Set(["reciprocal"]));
  });
});

describe("resolveSelectedEdges", () => {
  it("all-on selects both kinds", () => {
    expect(resolveSelectedEdges(makeFilter())).toEqual(new Set(["reciprocal", "single"]));
  });

  it("all-off selects no kinds", () => {
    expect(resolveSelectedEdges({ typeOfFilter: "all-off", filterValue: null })).toEqual(new Set());
  });

  it("custom selects the explicitly listed kinds", () => {
    expect(resolveSelectedEdges({ typeOfFilter: "custom", filterValue: ["single"] })).toEqual(
      new Set(["single"]),
    );
  });
});

describe("cloneEdgeSelectorFilter", () => {
  it("copies the filter with a fresh array for custom", () => {
    const source = { typeOfFilter: "custom", filterValue: ["reciprocal"] };
    const copy = cloneEdgeSelectorFilter(source);

    expect(copy).toEqual(source);
    expect(copy.filterValue).not.toBe(source.filterValue);
  });

  it("copies non-array filter values as-is", () => {
    expect(cloneEdgeSelectorFilter({ typeOfFilter: "all-off", filterValue: null })).toEqual({
      typeOfFilter: "all-off",
      filterValue: null,
    });
  });
});
