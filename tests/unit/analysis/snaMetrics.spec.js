// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { DirectedGraph } from "graphology";
import { describe, it, expect } from "vite-plus/test";

import {
  computeBroadcastClosenessCentrality,
  computeBurtConstraint,
  computeProximityToCentralNodes,
  computeValenteFujimotoBridging,
} from "@/analysis/sna/metrics/individualMetrics.js";
import { createSnaNetwork } from "@/analysis/sna/snaBase.js";
import {
  getGroupLevelMetrics,
  getIndividualLevelMetrics,
} from "@/analysis/sna/metrics/snaMetrics.js";

const makeMember = (id, likes = []) => ({ id, name: id, likes, dislikes: [] });

it("computes broadcast closeness along outgoing paths with reach adjustment", () => {
  const graph = createSnaNetwork(
    [makeMember("A", ["B"]), makeMember("B", ["C"]), makeMember("C")],
    "likes",
  );
  expect(computeBroadcastClosenessCentrality(graph)).toEqual({ A: 2 / 3, B: 1 / 2, C: 0 });
});

it("measures outgoing hops to the nearest center, not hops from a center", () => {
  const graph = new DirectedGraph();
  graph.mergeDirectedEdge("start", "middle");
  graph.mergeDirectedEdge("middle", "center");
  graph.mergeDirectedEdge("center", "sink");
  graph.mergeDirectedEdge("middle", "other");
  expect(computeProximityToCentralNodes(graph, [{ center: 1 }, { other: 2 }])).toEqual({
    start: 2,
    middle: 1,
    center: 0,
    other: 0,
    sink: NaN,
  });
});

it("averages directed link losses but requires two distinct neighbors", () => {
  const graph = new DirectedGraph();
  graph.mergeDirectedEdge("A", "B");
  graph.mergeDirectedEdge("B", "A");
  graph.mergeDirectedEdge("B", "C");
  graph.addDirectedEdge("B", "B");
  const scores = computeValenteFujimotoBridging(graph);
  expect(scores.A).toBe(0);
  expect(scores.C).toBe(0);
  // Losing A→B or B→C also breaks the two-step A→C path; losing B→A does not.
  expect(scores.B).toBeCloseTo((1.5 + 1 + 1.5) / (6 * 3), 12);
});

const GROUP_COLUMNS = [
  "numberOfNodes",
  "numberOfEdges",
  "numberOfMutualEdges",
  "numberOfMutualPairs",
  "minOutDegree",
  "Q1OutDegree",
  "medianOutDegree",
  "Q3OutDegree",
  "maxOutDegree",
  "IQROutDegree",
  "minInDegree",
  "Q1InDegree",
  "medianInDegree",
  "Q3InDegree",
  "maxInDegree",
  "IQRInDegree",
  "networkDensity",
  "networkCentralization",
  "networkReciprocity",
  "networkTransitivity",
  "networkFragmentation",
  "globalEfficiency",
];

const INDIVIDUAL_COLUMNS = [
  "inDegreeCentrality",
  "outDegreeCentrality",
  "degreeCentrality",
  "pageRank",
  "hitsAuthority",
  "hitsHub",
  "betweennessCentrality",
  "closenessCentrality",
  "closenessBroadcastCentrality",
  "bridgingCentrality",
  "localClustering",
  "burtConstraint",
  "coreNumber",
  "proximityToCentralNodes",
];

it("keeps non-convergent HITS scores unranked without affecting degree ranks", () => {
  const graph = createSnaNetwork([makeMember("A", ["B"]), makeMember("B", ["A"])], "likes");
  // Nearly equal edge weights make HITS exceed its iteration budget. Both must
  // be set: `createSnaNetwork` already writes the nomination-rank weight.
  graph.setEdgeAttribute("A", "B", "weight", 1.001);
  graph.setEdgeAttribute("B", "A", "weight", 1);
  const result = getIndividualLevelMetrics(graph);
  for (const key of ["hitsAuthority", "hitsHub"]) {
    const column = result.metrics.indexOf(key);
    expect(result.rawValuesByMetric[column]).toEqual([NaN, NaN]);
    expect(result.rankedValuesByMetric[column]).toEqual([NaN, NaN]);
  }
  expect(result.rankedValuesByMetric[result.metrics.indexOf("degreeCentrality")]).toEqual([1, 1]);
});

describe("getGroupLevelMetrics", () => {
  it("computes every metric for a complete mutual triangle", () => {
    const likesNetwork = createSnaNetwork(
      [makeMember("a", ["b", "c"]), makeMember("b", ["a", "c"]), makeMember("c", ["a", "b"])],
      "likes",
    );

    const result = getGroupLevelMetrics(likesNetwork);

    expect(result.ids).toEqual(["likes"]);
    expect(result.metrics).toEqual(GROUP_COLUMNS);
    expect(result.rawValuesById[0]).toEqual([
      3, 6, 6, 3, 2, 2, 2, 2, 2, 0, 2, 2, 2, 2, 2, 0, 1, 0, 1, 1, 0, 1,
    ]);
    // A single group row means every metric column ranks itself as 1.
    expect(result.rankedValuesById).toEqual([GROUP_COLUMNS.map(() => 1)]);
  });

  it("computes density and centralization for a star graph", () => {
    const likesNetwork = createSnaNetwork(
      [makeMember("a", []), makeMember("b", ["a"]), makeMember("c", ["a"]), makeMember("d", ["a"])],
      "likes",
    );

    const result = getGroupLevelMetrics(likesNetwork);

    const values = result.rawValuesById[0];
    const byName = Object.fromEntries(result.metrics.map((key, i) => [key, values[i]]));

    expect(byName.numberOfNodes).toBe(4);
    expect(byName.numberOfEdges).toBe(3);
    expect(byName.numberOfMutualEdges).toBe(0);
    expect(byName.minOutDegree).toBe(0);
    expect(byName.Q1OutDegree).toBeCloseTo(0.75, 10);
    expect(byName.medianOutDegree).toBe(1);
    expect(byName.Q3OutDegree).toBe(1);
    expect(byName.maxOutDegree).toBe(1);
    expect(byName.IQROutDegree).toBeCloseTo(0.25, 10);
    expect(byName.minInDegree).toBe(0);
    expect(byName.Q1InDegree).toBe(0);
    expect(byName.medianInDegree).toBe(0);
    expect(byName.Q3InDegree).toBeCloseTo(0.75, 10);
    expect(byName.maxInDegree).toBe(3);
    expect(byName.IQRInDegree).toBeCloseTo(0.75, 10);
    expect(byName.networkDensity).toBeCloseTo(0.25, 10);
    expect(byName.networkCentralization).toBeCloseTo(1, 10);
    expect(byName.networkReciprocity).toBe(0);
    expect(byName.networkTransitivity).toBe(0);
    // Only the three edges into the center are directed paths; the rest are unreachable.
    expect(byName.globalEfficiency).toBe(0.25);
  });

  it("counts only pairs outside the three-node chain as disconnected", () => {
    const graph = createSnaNetwork(
      [makeMember("a", ["b"]), makeMember("b", ["c"]), makeMember("c"), makeMember("d")],
      "likes",
    );
    const result = getGroupLevelMetrics(graph);
    expect(result.rawValuesById[0][result.metrics.indexOf("networkFragmentation")]).toBe(0.5);
    // a→b and b→c contribute 1, a→c contributes 1/2; reverse edges are absent.
    expect(result.rawValuesById[0][result.metrics.indexOf("globalEfficiency")]).toBeCloseTo(
      5 / 24,
      10,
    );
  });

  it("counts a one-way edge once and leaves the return pair unreachable", () => {
    const graph = createSnaNetwork([makeMember("a", ["b"]), makeMember("b")], "likes");
    const result = getGroupLevelMetrics(graph);
    expect(result.rawValuesById[0][result.metrics.indexOf("globalEfficiency")]).toBe(0.5);
  });

  it("handles a single-node graph without dividing by zero", () => {
    const likesNetwork = createSnaNetwork([makeMember("a")], "likes");

    const result = getGroupLevelMetrics(likesNetwork);

    expect(result.rawValuesById[0].slice(0, -1)).toEqual([
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    ]);
    expect(result.rawValuesById[0].at(-1)).toBeNaN();
  });
});

describe("getIndividualLevelMetrics", () => {
  it("returns degree centralities for a star graph", () => {
    const likesNetwork = createSnaNetwork(
      [makeMember("a", []), makeMember("b", ["a"]), makeMember("c", ["a"]), makeMember("d", ["a"])],
      "likes",
    );

    const result = getIndividualLevelMetrics(likesNetwork);

    expect(result.ids).toEqual(["a", "b", "c", "d"]);
    expect(result.metrics).toEqual(INDIVIDUAL_COLUMNS);

    const column = (name) => INDIVIDUAL_COLUMNS.indexOf(name);
    expect(result.rawValuesByMetric[column("closenessCentrality")]).toEqual([1, 0, 0, 0]);
    const broadcast = column("closenessBroadcastCentrality");
    expect(result.rawValuesByMetric[broadcast]).toEqual([0, 0.333, 0.333, 0.333]);
    expect(result.rankedValuesByMetric[broadcast]).toEqual([2, 1, 1, 1]);
    const inDegree = column("inDegreeCentrality");
    const outDegree = column("outDegreeCentrality");
    const degree = column("degreeCentrality");

    // Central node a: in-degree 3, out-degree 0, degree 3 (order - 1 = 3).
    expect(result.rawValuesById[0][inDegree]).toBe(1);
    expect(result.rawValuesById[0][outDegree]).toBe(0);
    expect(result.rawValuesById[0][degree]).toBe(1);

    // Leaf nodes: in-degree 0, out-degree 1, degree 1.
    for (const row of result.rawValuesById.slice(1)) {
      expect(row[inDegree]).toBe(0);
      expect(row[outDegree]).toBe(0.333);
      expect(row[degree]).toBe(0.333);
    }

    // Ranks are column-wise, highest raw score first: in-degree raw [1, 0, 0, 0]
    // ranks the central node as 1 and every leaf as 2.
    expect(result.rankedValuesById.map((row) => row[inDegree])).toEqual([1, 2, 2, 2]);
  });

  it("ranks centers ahead of nodes one hop away", () => {
    const graph = createSnaNetwork(
      [
        makeMember("center"),
        ...Array.from({ length: 10 }, (_, i) => makeMember(`leaf${i}`, ["center"])),
      ],
      "likes",
    );
    const result = getIndividualLevelMetrics(graph);
    const column = result.metrics.indexOf("proximityToCentralNodes");
    const distances = result.rawValuesByMetric[column];
    expect(new Set(distances)).toEqual(new Set([0, 1]));
    expect(result.rankedValuesByMetric[column]).toEqual(distances.map((distance) => distance + 1));
  });

  it("leaves every individual metric undefined for a single-node graph", () => {
    const likesNetwork = createSnaNetwork([makeMember("a")], "likes");

    const result = getIndividualLevelMetrics(likesNetwork);

    expect(result.ids).toEqual(["a"]);
    expect(result.rawValuesById).toEqual([Array(INDIVIDUAL_COLUMNS.length).fill(NaN)]);
  });

  it("counts reciprocal edges separately and peels leaves from the core", () => {
    const graph = createSnaNetwork(
      [makeMember("a", ["b"]), makeMember("b", ["a"]), makeMember("c", ["a"]), makeMember("d")],
      "likes",
    );
    const result = getIndividualLevelMetrics(graph);
    expect(result.rawValuesByMetric[result.metrics.indexOf("coreNumber")]).toEqual([2, 2, 1, 0]);
  });

  it("rounds equal PageRank shares to three decimal places", () => {
    // Cyclic lists give every member one first-place and one second-place
    // incoming nomination, so the rank weights do not break the symmetry.
    const likesNetwork = createSnaNetwork(
      [makeMember("a", ["b", "c"]), makeMember("b", ["c", "a"]), makeMember("c", ["a", "b"])],
      "likes",
    );

    const result = getIndividualLevelMetrics(likesNetwork);
    const pageRankColumn = INDIVIDUAL_COLUMNS.indexOf("pageRank");

    expect(result.rawValuesById.map((row) => row[pageRankColumn])).toEqual([0.333, 0.333, 0.333]);
  });

  it("gives an earlier nomination more PageRank and HITS authority than a later one", () => {
    const likesNetwork = createSnaNetwork(
      [makeMember("a", ["b", "c"]), makeMember("b"), makeMember("c")],
      "likes",
    );
    const result = getIndividualLevelMetrics(likesNetwork);
    const scores = (name) => result.rawValuesByMetric[result.metrics.indexOf(name)];

    const [pageRankA, pageRankB, pageRankC] = scores("pageRank");
    expect(pageRankB).toBeGreaterThan(pageRankC);
    expect(pageRankC).toBeGreaterThan(pageRankA);

    const [authorityA, authorityB, authorityC] = scores("hitsAuthority");
    expect(authorityB).toBeGreaterThan(authorityC);
    expect(authorityC).toBeGreaterThan(authorityA);
  });
});

it("sums squared redundant investments and leaves an isolated node undefined", () => {
  const graph = new DirectedGraph({ allowSelfLoops: true });
  graph.mergeDirectedEdge("ego", "left");
  graph.mergeDirectedEdge("ego", "right");
  graph.addNode("alone");
  graph.addDirectedEdge("ego", "ego");

  const open = computeBurtConstraint(graph);
  expect(open.ego).toBe(0.5);
  expect(open.left).toBe(1);
  expect(open.right).toBe(1);
  expect(open.alone).toBeNaN();

  // The self-loop is ignored. A link between the two contacts adds redundancy.
  graph.mergeDirectedEdge("left", "right");
  expect(computeBurtConstraint(graph).ego).toBeCloseTo(1.125, 12);
});

it("uses an intermediate node's other contacts, not only the ego neighborhood", () => {
  const graph = new DirectedGraph();
  graph.mergeDirectedEdge("ego", "q");
  graph.mergeDirectedEdge("ego", "w");
  graph.mergeDirectedEdge("q", "w");
  graph.mergeDirectedEdge("q", "x");
  // p(q, w) is 1/3 because q also invests in x. Omitting x would score 1.125.
  expect(computeBurtConstraint(graph).ego).toBeCloseTo(145 / 144, 12);
});

it("adds both directions of a nomination and weights an earlier listing more", () => {
  const graph = createSnaNetwork(
    [makeMember("a", ["b", "c"]), makeMember("b", ["a"]), makeMember("c")],
    "likes",
  );
  // a→b is 35 and b→a is 35, so that contact is 70; a→c is the later 34.
  expect(computeBurtConstraint(graph).a).toBeCloseTo((70 / 104) ** 2 + (34 / 104) ** 2, 12);
  expect(computeBurtConstraint(graph).b).toBe(1);
});

it("ranks a lower Burt constraint ahead of a redundant neighborhood", () => {
  const graph = createSnaNetwork(
    [
      makeMember("broker", ["left", "right"]),
      makeMember("left"),
      makeMember("right"),
      makeMember("a", ["b", "c"]),
      makeMember("b", ["a", "c"]),
      makeMember("c", ["a", "b"]),
      makeMember("alone"),
    ],
    "likes",
  );
  const result = getIndividualLevelMetrics(graph);
  const column = result.metrics.indexOf("burtConstraint");
  expect(result.metrics[column - 1]).toBe("localClustering");
  const raw = result.rawValuesByMetric[column];
  const ranks = result.rankedValuesByMetric[column];
  expect(raw[0]).toBeLessThan(raw[3]);
  expect(raw[6]).toBeNaN();
  expect(ranks[0]).toBe(1);
  expect(ranks[3]).toBeGreaterThan(ranks[0]);
  expect(ranks[6]).toBeNaN();
});

it("ranks local clustering by the fraction of connected neighbor pairs", () => {
  const graph = createSnaNetwork(
    [
      makeMember("a", ["b", "d"]),
      makeMember("b", ["a", "c"]),
      makeMember("c", ["a"]),
      makeMember("d"),
      makeMember("e"),
    ],
    "likes",
  );
  const result = getIndividualLevelMetrics(graph);
  const column = result.metrics.indexOf("localClustering");
  expect(result.rawValuesByMetric[column]).toEqual([0.333, 1, 1, NaN, NaN]);
  expect(result.rankedValuesByMetric[column]).toEqual([2, 1, 1, NaN, NaN]);
});
