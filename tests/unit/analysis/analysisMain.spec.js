// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { describe, it, expect, vi } from "vite-plus/test";

// The full pipeline renders SVG at the end. Stub the plotting step (which needs
// a browser DOM) so the rest of the analysis can be exercised end-to-end.
vi.mock("@/analysis/sna/plots/snaPlots.js", () => ({
  getSnaPlot: (graph, accentColor) => [
    {
      typeOfPreference: graph.getAttribute("typeOfPreference"),
      accentColor,
      svg: "<svg/>",
    },
  ],
}));

import { getGroupAnalysis } from "@/analysis/analysisMain.js";
import { palette } from "@/utils/palette.js";
import { getHogwartsMembers } from "../../fixtures/hogwarts.js";

const makeMember = (id, likes = [], dislikes = []) => ({
  id,
  name: id,
  likes,
  dislikes,
});

/**
 * Each node should carry every raw individual-level column, prefixed by the
 * table it came from (`sna_`, `moreno_`). An unprefixed copy would mean the
 * sources were mixed.
 *
 * @param {Array<Record<string, unknown>>} nodeInfo
 * @param {...{ prefix: string, table: { ids?: string[], metrics?: string[], rawValuesById?: number[][] } }} sources
 */
function expectZippedNodeMetrics(nodeInfo, ...sources) {
  const present = sources.filter(({ table }) => Array.isArray(table?.metrics));

  expect(present.length).toBeGreaterThan(0);
  for (const { table } of present) {
    expect(nodeInfo.map((node) => node.id)).toEqual(table.ids);
  }

  nodeInfo.forEach((node, nodeIndex) => {
    for (const { prefix, table } of present) {
      const values = table.rawValuesById?.[nodeIndex] ?? [];
      expect(values).toHaveLength(table.metrics.length);
      table.metrics.forEach((name, metricIndex) => {
        expect(node[`${prefix}_${name}`]).toEqual(values[metricIndex]);
        expect(node).not.toHaveProperty(name);
      });
    }
    expect(node).not.toHaveProperty("rawValuesById");
    expect(node).not.toHaveProperty("impactThresholds");
  });
}

describe("getGroupAnalysis", () => {
  it("combines every analysis step over the Hogwarts roster", () => {
    const result = getGroupAnalysis(getHogwartsMembers());

    expect(result).toHaveProperty("edgeTypes");
    expect(result).toHaveProperty("morenoGroupLevelMetrics");
    expect(result).toHaveProperty("morenoIndividualLevelMetrics");
    expect(result).toHaveProperty("morenoEgoGraphs");
    expect(result).toHaveProperty("snaLikesStructures");
    expect(result).toHaveProperty("snaLikesGroupLevelMetrics");
    expect(result).toHaveProperty("snaLikesIndividualLevelMetrics");
    expect(result).toHaveProperty("snaLikesPlots");
    expect(result).toHaveProperty("snaDislikesStructures");
    expect(result).toHaveProperty("snaDislikesGroupLevelMetrics");
    expect(result).toHaveProperty("snaDislikesIndividualLevelMetrics");
    expect(result).toHaveProperty("snaDislikesPlots");
    expect(result).toHaveProperty("snaLikesNodeInfo");
    expect(result).toHaveProperty("snaDislikesNodeInfo");
    expect(result).not.toHaveProperty("snaLikesNetwork");
    expect(result).not.toHaveProperty("snaDislikesNetwork");

    // Research is debugging-only and is omitted outside development.
    // `import.meta.env.DEV` is true under Vitest, so the field is present here.
    if (import.meta.env.DEV) {
      expect(result).toHaveProperty("research");
      expect(result.research).toHaveProperty("sociometricStatus");
      expect(result.research.sociometricStatus.impactThresholds).toHaveLength(9);
      expect(result.research.sociometricStatus.impactThresholds[0]).toEqual(
        expect.objectContaining({
          strategy: expect.any(String),
          thresholds: expect.objectContaining({
            low: expect.any(Number),
            high: expect.any(Number),
          }),
        }),
      );
    } else {
      expect(result).not.toHaveProperty("research");
    }

    // Eleven members flow through every step, and the roster contains both likes
    // and dislikes, so both SNA pipelines are populated.
    expect(result.snaLikesGroupLevelMetrics.rawValuesById[0][0]).toBe(11);
    expect(result.snaDislikesGroupLevelMetrics.ids).toEqual(["dislikes"]);
    expect(result.snaLikesIndividualLevelMetrics.ids).toEqual([
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "H",
      "I",
      "J",
      "K",
    ]);
    expect(result.snaDislikesIndividualLevelMetrics.ids).toEqual([
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "H",
      "I",
      "J",
      "K",
    ]);
    expect(result.morenoEgoGraphs).toHaveLength(11);
    expect(result.snaLikesPlots).toHaveLength(1);
    expect(result.snaLikesPlots[0].typeOfPreference).toBe("likes");
    expect(result.snaLikesPlots[0].accentColor).toBe(palette.accent);
    expect(result.snaDislikesPlots).toHaveLength(1);
    expect(result.snaDislikesPlots[0].typeOfPreference).toBe("dislikes");
    expect(result.snaDislikesPlots[0].accentColor).toBe(palette.reject);

    // Node info zips SNA and Moreno raw scores. Both graphs have edges here.
    expect(result.snaLikesNodeInfo).toHaveLength(11);
    expect(result.snaLikesNodeInfo[0]).toEqual(
      expect.objectContaining({
        id: "A",
        hasMutualEdge: expect.any(Boolean),
        inDegree: expect.any(Number),
        outDegree: expect.any(Number),
        sna_inDegreeCentrality: expect.any(Number),
        moreno_rp: expect.any(Number),
        edges_typeICount: expect.any(Number),
        edges_typeIShare: expect.any(Number),
        structures_asymmetricDyadsCount: expect.any(Number),
        structures_asymmetricDyadsShare: expect.any(Number),
      }),
    );
    expectZippedNodeMetrics(
      result.snaLikesNodeInfo,
      { prefix: "sna", table: result.snaLikesIndividualLevelMetrics },
      { prefix: "moreno", table: result.morenoIndividualLevelMetrics },
    );
    expectZippedNodeMetrics(
      result.snaDislikesNodeInfo,
      { prefix: "sna", table: result.snaDislikesIndividualLevelMetrics },
      { prefix: "moreno", table: result.morenoIndividualLevelMetrics },
    );
  });

  it("keeps analysing when a nomination is a self-choice or an unknown id", () => {
    const members = [makeMember("a", ["a", "ghost", "b"]), makeMember("b", ["a"])];

    expect(() => getGroupAnalysis(members)).not.toThrow();
    const { edgeTypes, morenoIndividualLevelMetrics } = getGroupAnalysis(members);

    expect(edgeTypes.typeI).toEqual([["a", "b"]]);
    expect(edgeTypes.typeVII).toEqual([]);
    expect(morenoIndividualLevelMetrics.ids).toEqual(["a", "b"]);
  });

  it("classifies the mutual like between the two members", () => {
    const members = [makeMember("a", ["b"]), makeMember("b", ["a"])];

    const { edgeTypes } = getGroupAnalysis(members);

    expect(edgeTypes.typeI).toEqual([["a", "b"]]);
  });

  it("computes Moreno group metrics for a mutual-like group", () => {
    const members = [makeMember("a", ["b"]), makeMember("b", ["a"])];

    const { morenoGroupLevelMetrics } = getGroupAnalysis(members);

    expect(morenoGroupLevelMetrics.metrics).toEqual([
      "cohesion",
      "cohesionTypeII",
      "conflict",
      "conflictTypeII",
      "positiveReciprocity",
      "negativeReciprocity",
    ]);
    const [
      cohesion,
      cohesionTypeII,
      conflict,
      conflictTypeII,
      positiveReciprocity,
      negativeReciprocity,
    ] = morenoGroupLevelMetrics.rawValuesById[0];

    expect(cohesion).toBe(1);
    expect(cohesionTypeII).toBe(1);
    expect(conflict).toBe(0);
    expect(conflictTypeII).toBe(0);
    expect(positiveReciprocity).toBeCloseTo(0.5, 10);
    expect(negativeReciprocity).toBeNaN();
  });

  it("computes SNA group metrics for the likes graph", () => {
    const members = [makeMember("a", ["b"]), makeMember("b", ["a"])];

    const { snaLikesGroupLevelMetrics } = getGroupAnalysis(members);

    expect(snaLikesGroupLevelMetrics.ids).toEqual(["likes"]);
    expect(snaLikesGroupLevelMetrics.rawValuesById[0]).toEqual([
      2, 2, 2, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 0, 1,
    ]);
  });

  it("skips the dislikes SNA step when nobody dislikes anyone", () => {
    const members = [makeMember("a", ["b"]), makeMember("b", ["a"])];

    const {
      edgeTypes,
      morenoIndividualLevelMetrics,
      snaLikesStructures,
      snaLikesIndividualLevelMetrics,
      snaLikesNodeInfo,
      snaDislikesGroupLevelMetrics,
      snaDislikesStructures,
      snaDislikesIndividualLevelMetrics,
      snaDislikesPlots,
      snaDislikesNodeInfo,
    } = getGroupAnalysis(members);

    expect(snaDislikesGroupLevelMetrics).toEqual({});
    expect(snaDislikesStructures).toEqual({});
    expect(snaDislikesIndividualLevelMetrics).toEqual({});
    expect(snaDislikesPlots).toEqual([]);
    expect(snaDislikesNodeInfo).toHaveLength(2);
    expect(snaDislikesNodeInfo[0]).not.toHaveProperty("sna_inDegreeCentrality");
    expect(snaDislikesNodeInfo[0]).toHaveProperty("moreno_rp");
    // Edge counts are shared; structure counts follow the graph that produced them.
    // Both are flattened to prefixed scalars, not left as `{ count, share }`.
    expect(snaLikesNodeInfo[0].edges_typeICount).toBe(edgeTypes.memberInEdges.a.typeI.count);
    expect(snaLikesNodeInfo[0].edges_typeIShare).toBe(edgeTypes.memberInEdges.a.typeI.share);
    expect(snaLikesNodeInfo[0]).not.toHaveProperty("typeICount");
    expect(snaLikesNodeInfo[0].structures_symmetricDyadsCount).toBe(
      snaLikesStructures.memberInStructures.a.symmetricDyads.count,
    );
    expect(snaDislikesNodeInfo[0].edges_typeICount).toBe(edgeTypes.memberInEdges.a.typeI.count);
    expect(snaDislikesNodeInfo[0]).not.toHaveProperty("structures_symmetricDyadsCount");
    expectZippedNodeMetrics(
      snaLikesNodeInfo,
      { prefix: "sna", table: snaLikesIndividualLevelMetrics },
      { prefix: "moreno", table: morenoIndividualLevelMetrics },
    );
    expectZippedNodeMetrics(snaDislikesNodeInfo, {
      prefix: "moreno",
      table: morenoIndividualLevelMetrics,
    });
  });

  it("computes dislikes SNA metrics, structures and plots when dislikes exist", () => {
    const members = [makeMember("a", [], ["b"]), makeMember("b", [], ["a"])];

    const {
      morenoIndividualLevelMetrics,
      snaLikesGroupLevelMetrics,
      snaDislikesGroupLevelMetrics,
      snaDislikesStructures,
      snaDislikesIndividualLevelMetrics,
      snaDislikesPlots,
      snaDislikesNodeInfo,
    } = getGroupAnalysis(members);

    // With no likes edges, the two members are fully disconnected.
    expect(snaLikesGroupLevelMetrics.rawValuesById[0]).toEqual([
      2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0,
    ]);

    expect(snaDislikesGroupLevelMetrics.ids).toEqual(["dislikes"]);
    expect(snaDislikesGroupLevelMetrics.rawValuesById[0]).toEqual([
      2, 2, 2, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 0, 1,
    ]);

    expect(snaDislikesStructures.asymmetricDyads.structures).toEqual([]);
    expect(snaDislikesStructures.symmetricDyads.structures).toEqual([["a", "b"]]);
    expect(snaDislikesStructures.cliques.structures).toEqual([]);
    expect(snaDislikesStructures.strongComponentsWithReciprocalEdges.structures).toEqual([]);
    expect(snaDislikesStructures.strongComponents.structures).toEqual([]);
    expect(snaDislikesStructures.weakComponents.structures).toEqual([]);
    expect(snaDislikesStructures.louvainCommunities.structures).toEqual([]);
    expect(snaDislikesStructures.louvainCommunities.modularity).toBeCloseTo(0, 10);
    expect(snaDislikesStructures.leidenCommunities.structures).toEqual([]);
    expect(snaDislikesStructures.leidenCommunities.modularity).toBeCloseTo(0, 10);
    expect(snaDislikesIndividualLevelMetrics.ids).toEqual(["a", "b"]);
    expect(snaDislikesPlots).toHaveLength(1);
    expect(snaDislikesPlots[0].typeOfPreference).toBe("dislikes");
    expect(snaDislikesPlots[0].accentColor).toBe(palette.reject);
    expect(snaDislikesNodeInfo[0]).toHaveProperty("sna_inDegreeCentrality");
    expectZippedNodeMetrics(
      snaDislikesNodeInfo,
      { prefix: "sna", table: snaDislikesIndividualLevelMetrics },
      { prefix: "moreno", table: morenoIndividualLevelMetrics },
    );
  });

  it("produces a likes plot with the blue accent color", () => {
    const members = [makeMember("a", ["b"]), makeMember("b", ["a"])];

    const { snaLikesPlots } = getGroupAnalysis(members);

    expect(snaLikesPlots).toHaveLength(1);
    expect(snaLikesPlots[0].typeOfPreference).toBe("likes");
    expect(snaLikesPlots[0].accentColor).toBe(palette.accent);
  });

  it("always produces a likes plot, even when the likes graph is empty", () => {
    const members = [makeMember("a", [], ["b"]), makeMember("b", [], ["a"])];

    const { snaLikesPlots } = getGroupAnalysis(members);

    expect(snaLikesPlots).toHaveLength(1);
    expect(snaLikesPlots[0].typeOfPreference).toBe("likes");
    expect(snaLikesPlots[0].accentColor).toBe(palette.accent);
  });
});
