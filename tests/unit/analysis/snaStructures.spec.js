// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { describe, it, expect, vi } from "vite-plus/test";

import { createSnaNetwork } from "@/analysis/sna/snaBase.js";
import { computeClosedStructures } from "@/analysis/sna/structures/closedStructures.js";
import { getSnaStructures } from "@/analysis/sna/structures/snaStructures.js";

const makeMember = (id, likes = []) => ({ id, name: id, likes, dislikes: [] });

const STRUCTURE_KEYS = [
  "asymmetricDyads",
  "symmetricDyads",
  "cliques",
  "strongComponentsWithReciprocalEdges",
  "strongComponents",
  "weakComponents",
];

it("classifies each member set once across categories and keeps its first ordering", () => {
  const graph = createSnaNetwork(
    [
      makeMember("a", ["b"]),
      makeMember("b", ["c"]),
      makeMember("c", ["a"]),
      makeMember("d", ["a"]),
    ],
    "likes",
  );
  const visit = vi.spyOn(graph, "someOutEdge");
  const { closedStructures, quasiClosedStructures } = computeClosedStructures(graph, {
    first: {
      structures: [
        ["c", "a", "b"],
        ["d", "a", "b"],
        ["b", "c", "d"],
      ],
    },
    second: {
      structures: [
        ["d", "c", "b"],
        ["d", "b", "a"],
        ["c", "b", "a"],
      ],
    },
  });
  expect(closedStructures).toEqual({
    structures: [["c", "a", "b"]],
  });
  expect(quasiClosedStructures).toEqual({
    structures: [["d", "a", "b"]],
  });
  expect(visit.mock.calls.map(([node]) => node)).toEqual([
    "c",
    "a",
    "b",
    "d",
    "a",
    "b",
    "b",
    "c",
    "d",
  ]);
});

it.each([
  ["undersized", ["a", "b"]],
  ["effective whole-graph", ["a", "b", "c"]],
])("skips %s candidates before traversing outgoing edges", (_label, group) => {
  const graph = createSnaNetwork(
    [makeMember("a", ["b"]), makeMember("b", ["c"]), makeMember("c"), makeMember("isolated")],
    "likes",
  );
  const visit = vi.spyOn(graph, "someOutEdge");
  const result = computeClosedStructures(graph, { candidates: { structures: [group] } });
  expect(visit).not.toHaveBeenCalled();
  expect(result.closedStructures).toEqual({ structures: [] });
  expect(result.quasiClosedStructures).toEqual({ structures: [] });
});

describe("getSnaStructures", () => {
  it("returns one object per structure type and the community partitions", () => {
    const members = [
      makeMember("a", ["b", "c"]),
      makeMember("b", ["a", "c"]),
      makeMember("c", ["a", "b"]),
    ];
    const likesNetwork = createSnaNetwork(members, "likes");

    const result = getSnaStructures(likesNetwork);

    expect(Object.keys(result)).toEqual([
      ...STRUCTURE_KEYS,
      "louvainCommunities",
      "leidenCommunities",
      "closedStructures",
      "quasiClosedStructures",
      "closedDyads",
      "memberInStructures",
    ]);
    // The triangle fills the graph, and dyads are too small to qualify.
    expect(result.closedStructures).toEqual({ structures: [] });
    expect(result.quasiClosedStructures).toEqual({ structures: [] });
    STRUCTURE_KEYS.forEach((key) => {
      expect(result[key]).toHaveProperty("structures");
      expect(result[key].structures).toBeInstanceOf(Array);
    });

    expect(result.louvainCommunities).toHaveProperty("structures");
    expect(result.louvainCommunities).toHaveProperty("modularity");
    expect(result.louvainCommunities.structures).toBeInstanceOf(Array);
    expect(typeof result.louvainCommunities.modularity).toBe("number");

    expect(result.leidenCommunities).toHaveProperty("structures");
    expect(result.leidenCommunities).toHaveProperty("modularity");
    expect(result.leidenCommunities.structures).toBeInstanceOf(Array);
    expect(typeof result.leidenCommunities.modularity).toBe("number");
  });

  it("allows incoming external ties but excludes cliques with outgoing external ties", () => {
    const members = [
      makeMember("a", ["b"]),
      makeMember("b", ["c"]),
      makeMember("c", ["a"]),
      makeMember("d", ["e", "a"]),
      makeMember("e", ["f"]),
      makeMember("f", ["d"]),
    ];
    const { cliques, closedStructures } = getSnaStructures(createSnaNetwork(members, "likes"));
    expect(cliques.structures).toHaveLength(2);
    expect(closedStructures.structures).toEqual([["a", "b", "c"]]);
  });

  it("counts an incoming-only outsider when classifying a quasi-closed clique", () => {
    const members = [
      makeMember("a", ["b"]),
      makeMember("b", ["c"]),
      makeMember("c", ["a", "d"]),
      makeMember("d"),
    ];
    const { cliques, closedStructures, quasiClosedStructures } = getSnaStructures(
      createSnaNetwork(members, "likes"),
    );
    expect(quasiClosedStructures.structures).toEqual([["a", "b", "c"]]);
    expect(cliques).toEqual({ structures: [["a", "b", "c"]] });
    expect(closedStructures).toEqual({ structures: [] });
  });

  it("reports a closed four-member clique and only the dyad without outgoing external ties", () => {
    const members = [
      makeMember("d"),
      makeMember("c", ["d"]),
      makeMember("b", ["c", "d"]),
      makeMember("a", ["b", "c", "d"]),
      makeMember("e", ["f"]),
      makeMember("f", ["e"]),
      makeMember("g", ["h", "a"]),
      makeMember("h", ["g"]),
    ];
    const { closedStructures, closedDyads } = getSnaStructures(createSnaNetwork(members, "likes"));
    expect(closedDyads).toEqual({ structures: [["e", "f"]] });
    expect(closedStructures.structures).toContainEqual(["a", "b", "c", "d"]);
  });

  it("reports symmetric dyads and cliques for a mutual triangle", () => {
    const members = [
      makeMember("a", ["b", "c"]),
      makeMember("b", ["a", "c"]),
      makeMember("c", ["a", "b"]),
    ];
    const likesNetwork = createSnaNetwork(members, "likes");

    const {
      asymmetricDyads,
      symmetricDyads,
      cliques,
      strongComponentsWithReciprocalEdges,
      strongComponents,
      weakComponents,
    } = getSnaStructures(likesNetwork);

    expect(asymmetricDyads.structures).toEqual([]);
    expect(symmetricDyads.structures).toEqual([
      ["a", "b"],
      ["a", "c"],
      ["b", "c"],
    ]);
    expect(cliques.structures).toEqual([["a", "b", "c"]]);
    expect(strongComponentsWithReciprocalEdges.structures).toEqual([["a", "b", "c"]]);
    expect(strongComponents.structures).toEqual([["a", "b", "c"]]);
    expect(weakComponents.structures).toEqual([["a", "b", "c"]]);
  });

  it("separates asymmetric and symmetric dyads", () => {
    const members = [makeMember("a", ["b", "c"]), makeMember("b", ["a"]), makeMember("c", [])];
    const likesNetwork = createSnaNetwork(members, "likes");

    const { asymmetricDyads, symmetricDyads } = getSnaStructures(likesNetwork);

    expect(asymmetricDyads.structures).toEqual([["a", "c"]]);
    expect(symmetricDyads.structures).toEqual([["a", "b"]]);
  });

  it("counts each member's memberships as a share of the category", () => {
    const members = [makeMember("a", ["b", "c"]), makeMember("b", ["a"]), makeMember("c", [])];
    const result = getSnaStructures(createSnaNetwork(members, "likes"));

    // One row per node, including a member absent from a category.
    expect(Object.keys(result.memberInStructures)).toEqual(["a", "b", "c"]);
    for (const category of Object.keys(result)) {
      if (category === "memberInStructures") continue;
      const list = result[category].structures;
      for (const memberId of ["a", "b", "c"]) {
        const count = list.filter((structure) => structure.includes(memberId)).length;
        expect(result.memberInStructures[memberId][category]).toEqual({
          count,
          share: list.length === 0 ? 0 : count / list.length,
        });
      }
    }

    // The known dyads: one asymmetric pair credits a and c, one symmetric pair credits a and b.
    expect(result.memberInStructures.a.asymmetricDyads).toEqual({ count: 1, share: 1 });
    expect(result.memberInStructures.b.asymmetricDyads).toEqual({ count: 0, share: 0 });
    expect(result.memberInStructures.a.symmetricDyads).toEqual({ count: 1, share: 1 });
    expect(result.memberInStructures.c.symmetricDyads).toEqual({ count: 0, share: 0 });
  });

  it("drops strong and weak components smaller than three members", () => {
    const members = [
      makeMember("a", ["b"]),
      makeMember("b", ["c"]),
      makeMember("c", ["d"]),
      makeMember("d", []),
    ];
    const likesNetwork = createSnaNetwork(members, "likes");

    const {
      asymmetricDyads,
      symmetricDyads,
      cliques,
      strongComponentsWithReciprocalEdges,
      strongComponents,
      weakComponents,
    } = getSnaStructures(likesNetwork);

    expect(asymmetricDyads.structures).toEqual([
      ["a", "b"],
      ["b", "c"],
      ["c", "d"],
    ]);
    expect(symmetricDyads.structures).toEqual([]);
    expect(cliques.structures).toEqual([]);
    expect(strongComponentsWithReciprocalEdges.structures).toEqual([]);
    // Each node is its own strongly connected component, so every one is
    // smaller than the three-member minimum.
    expect(strongComponents.structures).toEqual([]);
    expect(weakComponents.structures).toEqual([["a", "b", "c", "d"]]);
  });

  it("reports strongly connected reciprocal components of at least three members", () => {
    const members = [
      makeMember("a", ["b", "d"]),
      makeMember("b", ["a", "c"]),
      makeMember("c", ["b", "d"]),
      makeMember("d", ["a", "c"]),
    ];
    const likesNetwork = createSnaNetwork(members, "likes");

    const {
      asymmetricDyads,
      symmetricDyads,
      cliques,
      strongComponentsWithReciprocalEdges,
      strongComponents,
      weakComponents,
    } = getSnaStructures(likesNetwork);

    expect(asymmetricDyads.structures).toEqual([]);
    expect(symmetricDyads.structures).toEqual([
      ["a", "b"],
      ["a", "d"],
      ["b", "c"],
      ["c", "d"],
    ]);
    expect(cliques.structures).toEqual([]);
    expect(strongComponentsWithReciprocalEdges.structures).toEqual([["a", "b", "c", "d"]]);
    expect(strongComponents.structures).toEqual([["a", "b", "c", "d"]]);
    expect(weakComponents.structures).toEqual([["a", "b", "c", "d"]]);
  });

  it("reports louvain communities as a partition of every member", () => {
    const members = [
      makeMember("a", ["b", "c"]),
      makeMember("b", ["a", "c"]),
      makeMember("c", ["a", "b"]),
    ];
    const likesNetwork = createSnaNetwork(members, "likes");

    const { louvainCommunities } = getSnaStructures(likesNetwork, { seed: 42, runs: 5 });

    // A partition: every member appears exactly once across the communities.
    expect(louvainCommunities.structures.flat().sort()).toEqual(["a", "b", "c"]);
    expect(Number.isFinite(louvainCommunities.modularity)).toBe(true);
  });

  it("reports leiden communities as a partition of every member", () => {
    const members = [
      makeMember("a", ["b", "c"]),
      makeMember("b", ["a", "c"]),
      makeMember("c", ["a", "b"]),
    ];
    const likesNetwork = createSnaNetwork(members, "likes");

    const { leidenCommunities } = getSnaStructures(likesNetwork, { seed: 42, runs: 5 });

    // A partition: every member appears exactly once across the communities.
    expect(leidenCommunities.structures.flat().sort()).toEqual(["a", "b", "c"]);
    expect(Number.isFinite(leidenCommunities.modularity)).toBe(true);
  });

  it("reports no communities and q = 0 for an edgeless graph", () => {
    const members = [makeMember("a"), makeMember("b"), makeMember("c")];
    const likesNetwork = createSnaNetwork(members, "likes");

    const { louvainCommunities, leidenCommunities } = getSnaStructures(likesNetwork);

    expect(louvainCommunities.modularity).toBe(0);
    expect(louvainCommunities.structures).toEqual([]);
    expect(leidenCommunities.modularity).toBe(0);
    expect(leidenCommunities.structures).toEqual([]);
  });

  it("returns the same communities when the same graph is analysed twice", () => {
    const members = [
      makeMember("a", ["b", "c", "d"]),
      makeMember("b", ["a"]),
      makeMember("c", ["d"]),
      makeMember("d", ["c", "a"]),
      makeMember("e", ["a", "b"]),
      makeMember("f", ["e"]),
    ];
    const likesNetwork = createSnaNetwork(members, "likes");

    const first = getSnaStructures(likesNetwork);
    const second = getSnaStructures(likesNetwork);

    expect(second.louvainCommunities).toEqual(first.louvainCommunities);
    expect(second.leidenCommunities).toEqual(first.leidenCommunities);
  });
});
