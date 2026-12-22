// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { describe, it, expect } from "vite-plus/test";
import { ref } from "vue";
import {
  cloneFilterState,
  resolveFilterSelection,
  useFilterState,
} from "@/composables/report/useFilterState";

const NODES = [
  { id: "a", hasMutualEdge: true, inDegree: 2 },
  { id: "b", hasMutualEdge: true, inDegree: 1 },
  { id: "c", hasMutualEdge: false, inDegree: 0 },
  { id: "d", hasMutualEdge: false, inDegree: 3 },
];

const ALL_IDS = new Set(["a", "b", "c", "d"]);

describe("useFilterState", () => {
  it("emphasize starts with every node selected", () => {
    const filter = useFilterState("emphasize", ref(NODES));

    expect(filter.typeOfFilter).toBe("node");
    expect(filter.filterState).toEqual({ typeOfFilter: "all-on", filterValue: null });
    expect(filter.selection.value).toEqual(ALL_IDS);
  });

  it("colorize starts with nothing selected", () => {
    const filter = useFilterState("colorize", ref(NODES));

    expect(filter.typeOfFilter).toBe("node");
    expect(filter.filterState).toEqual({ typeOfFilter: "all-off", filterValue: null });
    expect(filter.selection.value.size).toBe(0);
  });

  it("edges starts with both kinds selected", () => {
    const filter = useFilterState("edges");

    expect(filter.typeOfFilter).toBe("edge");
    expect(filter.filterState).toEqual({ typeOfFilter: "all-on", filterValue: null });
    expect(filter.selection.value).toEqual(new Set(["reciprocal", "single"]));
  });

  it("setFilterState replaces the intent and derives the selection", () => {
    const filter = useFilterState("emphasize", ref(NODES));
    filter.setFilterState({ typeOfFilter: "custom", filterValue: ["b", "c"] });

    expect(filter.filterState).toEqual({ typeOfFilter: "custom", filterValue: ["b", "c"] });
    expect(filter.selection.value).toEqual(new Set(["b", "c"]));
  });
});

describe("resolveFilterSelection", () => {
  it("all-on selects the whole universe", () => {
    const allOn = { typeOfFilter: "all-on", filterValue: null };

    expect(resolveFilterSelection("emphasize", allOn, NODES)).toEqual(ALL_IDS);
    expect(resolveFilterSelection("edges", allOn)).toEqual(new Set(["reciprocal", "single"]));
  });

  it("all-off selects nothing", () => {
    expect(
      resolveFilterSelection("colorize", { typeOfFilter: "all-off", filterValue: null }, NODES),
    ).toEqual(new Set());
  });

  it("custom selects the listed ids", () => {
    expect(
      resolveFilterSelection(
        "colorize",
        { typeOfFilter: "custom", filterValue: ["a", "d"] },
        NODES,
      ),
    ).toEqual(new Set(["a", "d"]));
  });

  it("unknown modes fall back to the type's initial mode", () => {
    const unknown = { typeOfFilter: "nope", filterValue: null };

    expect(resolveFilterSelection("emphasize", unknown, NODES)).toEqual(ALL_IDS);
    expect(resolveFilterSelection("colorize", unknown, NODES)).toEqual(new Set());
  });
});

describe("cloneFilterState", () => {
  it("copies the filter with a fresh array for custom", () => {
    const source = { typeOfFilter: "custom", filterValue: ["a", "b"] };
    const copy = cloneFilterState(source);

    expect(copy).toEqual(source);
    expect(copy.filterValue).not.toBe(source.filterValue);
  });

  it("copies non-array filter values as-is", () => {
    expect(cloneFilterState({ typeOfFilter: "all-off", filterValue: null })).toEqual({
      typeOfFilter: "all-off",
      filterValue: null,
    });
  });
});
