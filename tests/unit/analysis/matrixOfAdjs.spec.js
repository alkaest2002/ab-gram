// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { describe, it, expect } from "vite-plus/test";
import * as np from "numpy-ts";

import {
  createAdjacencyMatrix,
  createAdjacencyMatrices,
  getMemberIndices,
} from "@/analysis/common/adjacencyMatrices.js";
import { getEdgeTypes } from "@/analysis/edges/edgeTypes.js";
import { getHogwartsMembers } from "../../fixtures/hogwarts.js";

const makeMember = (id, likes = [], dislikes = []) => ({ id, likes, dislikes });

describe("createAdjacencyMatrix", () => {
  it("throws for an unknown preference type", () => {
    expect(() => createAdjacencyMatrix([makeMember("a")], "neutral")).toThrow(
      'Unknown preference "neutral". Expected "likes" or "dislikes".',
    );
  });

  it("builds a matrix where rows choose columns", () => {
    const members = [makeMember("a", ["b"]), makeMember("b", ["a", "c"]), makeMember("c", [])];

    const matrix = createAdjacencyMatrix(members, "likes");

    expect(matrix.tolist()).toEqual([
      [0, 1, 0],
      [1, 0, 1],
      [0, 0, 0],
    ]);
  });

  it("ignores references to unknown member ids", () => {
    const members = [makeMember("a", ["b"]), makeMember("b", ["ghost"])];

    const matrix = createAdjacencyMatrix(members, "likes");

    expect(matrix.tolist()).toEqual([
      [0, 1],
      [0, 0],
    ]);
  });

  it("ignores a self-nomination", () => {
    const members = [makeMember("a", ["a", "b"]), makeMember("b", [])];

    expect(createAdjacencyMatrix(members, "likes").tolist()).toEqual([
      [0, 1],
      [0, 0],
    ]);
  });
});

describe("createAdjacencyMatrices", () => {
  it("builds both preference matrices from the Hogwarts roster", () => {
    const { adjLikes, adjDislikes } = createAdjacencyMatrices(getHogwartsMembers());

    // Rows and columns follow member order A..K; entry (i, j) is 1 when member
    // i chose member j for that preference.
    expect(adjLikes.tolist()).toEqual([
      [0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0],
      [1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0],
      [1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1],
      [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0],
      [1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0],
      [0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0],
      [0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
      [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 0],
    ]);
    expect(adjDislikes.tolist()).toEqual([
      [0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1],
      [1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1],
      [1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0],
    ]);
  });
});

describe("getMemberIndices", () => {
  it("returns the Hogwarts member ids in matrix row order", () => {
    expect(getMemberIndices(getHogwartsMembers())).toEqual([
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
  });
});

describe("getEdgeTypes", () => {
  const classify = (likes, dislikes, memberIndices) =>
    getEdgeTypes(np.array(likes), np.array(dislikes), memberIndices);

  it("classifies a mutual like as type I", () => {
    const result = classify(
      [
        [0, 1],
        [1, 0],
      ],
      [
        [0, 0],
        [0, 0],
      ],
      ["a", "b"],
    );

    expect(result.typeI).toEqual([["a", "b"]]);
    expect(result.typeII).toEqual([]);
  });

  it.each([0, 1])("preserves mixed nominations when member %i gives both responses", (mixed) => {
    const ids = ["a", "b"];
    const other = 1 - mixed;
    const bothDirections = [
      [0, 1],
      [1, 0],
    ];
    const oneDirection = [
      [0, 0],
      [0, 0],
    ];
    oneDirection[mixed][other] = 1;
    const third = { count: 1, share: 1 / 3 };

    // The other member only likes. The pair is a mutual like and an opposed
    // exchange, listed liker -> disliker. The mixed nomination is type VI.
    const liked = classify(bothDirections, oneDirection, ids);
    expect(liked.typeI).toEqual([["a", "b"]]);
    expect(liked.typeV).toEqual([[ids[other], ids[mixed]]]);
    expect(liked.typeVI).toEqual([[ids[mixed], ids[other]]]);
    expect(liked.memberInEdges[ids[mixed]]).toMatchObject({
      typeI: third,
      typeV: third,
      typeVI: third,
    });
    expect(liked.memberInEdges[ids[other]]).toMatchObject({
      typeI: { count: 1, share: 0.5 },
      typeV: { count: 1, share: 0.5 },
      typeVI: { count: 0, share: 0 },
    });

    // The other member only dislikes. Same pair, now a mutual dislike; the
    // opposed edge is still oriented toward the member who dislikes.
    const disliked = classify(oneDirection, bothDirections, ids);
    expect(disliked.typeIV).toEqual([["a", "b"]]);
    expect(disliked.typeV).toEqual([[ids[mixed], ids[other]]]);
    expect(disliked.typeVI).toEqual([[ids[mixed], ids[other]]]);
    expect(disliked.memberInEdges[ids[mixed]]).toMatchObject({
      typeIV: third,
      typeV: third,
      typeVI: third,
    });
    expect(disliked.memberInEdges[ids[other]]).toMatchObject({
      typeIV: { count: 1, share: 0.5 },
      typeV: { count: 1, share: 0.5 },
      typeVI: { count: 0, share: 0 },
    });
  });

  it("classifies a one-sided like as type II", () => {
    const result = classify(
      [
        [0, 1],
        [0, 0],
      ],
      [
        [0, 0],
        [0, 0],
      ],
      ["a", "b"],
    );

    expect(result.typeII).toEqual([["a", "b"]]);
    expect(result.typeI).toEqual([]);
    expect(result.typeIII).toEqual([]);
    expect(result.typeIV).toEqual([]);
    expect(result.typeV).toEqual([]);
    expect(result.typeVI).toEqual([]);
  });

  it("classifies a one-sided dislike as type III", () => {
    const result = classify(
      [
        [0, 0],
        [0, 0],
      ],
      [
        [0, 1],
        [0, 0],
      ],
      ["a", "b"],
    );

    expect(result.typeIII).toEqual([["a", "b"]]);
    expect(result.typeI).toEqual([]);
    expect(result.typeIV).toEqual([]);
  });

  it("classifies a mutual dislike as type IV", () => {
    const result = classify(
      [
        [0, 0],
        [0, 0],
      ],
      [
        [0, 1],
        [1, 0],
      ],
      ["a", "b"],
    );

    expect(result.typeIV).toEqual([["a", "b"]]);
  });

  it("classifies an opposed exchange once, oriented from the liker to the disliker", () => {
    // a likes b; b dislikes a. Both directions describe one exchange.
    const result = classify(
      [
        [0, 1],
        [0, 0],
      ],
      [
        [0, 0],
        [1, 0],
      ],
      ["a", "b"],
    );

    expect(result.typeV).toEqual([["a", "b"]]);
    expect(result.typeVI).toEqual([]);
    expect(result.memberInEdges.a.typeV).toEqual({ count: 1, share: 1 });
    expect(result.memberInEdges.b.typeV).toEqual({ count: 1, share: 1 });
  });

  it("classifies a both-like-and-dislike edge as type VI", () => {
    const result = classify(
      [
        [0, 1],
        [0, 0],
      ],
      [
        [0, 1],
        [0, 0],
      ],
      ["a", "b"],
    );

    expect(result.typeVI).toEqual([["a", "b"]]);
    expect(result.typeI).toEqual([]);
    expect(result.typeV).toEqual([]);
  });

  it("sorts each type's edges by the choosing member id", () => {
    // Both `c -> b` and `a -> b` are one-sided likes. `argwhere` walks the
    // matrix in row-major order, which follows the memberIds order `["c", "a",
    // "b"]`, so the edges come out `[c -> b, a -> b]` before sorting. Sorting
    // by the first element (the choosing member) reorders them to `a -> b` then
    // `c -> b`, regardless of that input order.
    const result = classify(
      [
        [0, 0, 1], // c likes b
        [0, 0, 1], // a likes b
        [0, 0, 0], // b likes nobody
      ],
      [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ],
      ["c", "a", "b"],
    );

    expect(result.typeII).toEqual([
      ["a", "b"],
      ["c", "b"],
    ]);
  });

  it("reports each member's edge types as a share of their total edges", () => {
    const result = classify(
      [
        [0, 1, 0, 0], // a likes b
        [0, 0, 0, 0], // b likes nobody
        [0, 0, 0, 0], // c likes nobody
        [0, 0, 0, 0], // d likes nobody
      ],
      [
        [0, 0, 1, 0], // a dislikes c
        [0, 0, 0, 0], // b dislikes nobody
        [1, 0, 0, 0], // c dislikes a
        [0, 0, 0, 0], // d dislikes nobody
      ],
      ["a", "b", "c", "d"],
    );

    expect(result.memberInEdges.a).toEqual({
      typeI: { count: 0, share: 0 },
      typeII: { count: 1, share: 0.5 },
      typeIII: { count: 0, share: 0 },
      typeIV: { count: 1, share: 0.5 },
      typeV: { count: 0, share: 0 },
      typeVI: { count: 0, share: 0 },
    });
    // `b` only receives a one-sided like; it never chooses anyone, so it has
    // no attributed edges of its own.
    expect(result.memberInEdges.b).toEqual({
      typeI: { count: 0, share: 0 },
      typeII: { count: 0, share: 0 },
      typeIII: { count: 0, share: 0 },
      typeIV: { count: 0, share: 0 },
      typeV: { count: 0, share: 0 },
      typeVI: { count: 0, share: 0 },
    });
    expect(result.memberInEdges.c).toEqual({
      typeI: { count: 0, share: 0 },
      typeII: { count: 0, share: 0 },
      typeIII: { count: 0, share: 0 },
      typeIV: { count: 1, share: 1 },
      typeV: { count: 0, share: 0 },
      typeVI: { count: 0, share: 0 },
    });
    expect(result.memberInEdges.d).toEqual({
      typeI: { count: 0, share: 0 },
      typeII: { count: 0, share: 0 },
      typeIII: { count: 0, share: 0 },
      typeIV: { count: 0, share: 0 },
      typeV: { count: 0, share: 0 },
      typeVI: { count: 0, share: 0 },
    });
  });

  it("keeps zero shares (not NaN) for members with no edges", () => {
    const result = classify(
      [
        [0, 0],
        [0, 0],
      ],
      [
        [0, 0],
        [0, 0],
      ],
      ["a", "b"],
    );

    const zeroShares = {
      typeI: { count: 0, share: 0 },
      typeII: { count: 0, share: 0 },
      typeIII: { count: 0, share: 0 },
      typeIV: { count: 0, share: 0 },
      typeV: { count: 0, share: 0 },
      typeVI: { count: 0, share: 0 },
    };

    expect(result.memberInEdges.a).toEqual(zeroShares);
    expect(result.memberInEdges.b).toEqual(zeroShares);
  });
});
