// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { describe, it, expect } from "vite-plus/test";
import { DirectedGraph } from "graphology";

import { createSnaNetwork } from "@/analysis/sna/snaBase.js";
import { MAX_MEMBERS_COUNT } from "@/utils/group/validationHelpers.js";
import { getHogwartsMembers } from "../../fixtures/hogwarts.js";

describe("createSnaNetwork", () => {
  it("adds a node per member keyed by id and labelled with their name", () => {
    const members = getHogwartsMembers();

    const likesNetwork = createSnaNetwork(members, "likes");

    expect(likesNetwork.order).toBe(members.length);
    expect(likesNetwork.hasNode("A")).toBe(true);
    expect(likesNetwork.hasNode("I")).toBe(true);
    expect(likesNetwork.getNodeAttribute("A", "memberName")).toBe("Potter, Harry");
    expect(likesNetwork.getNodeAttribute("I", "memberName")).toBe("Diggory, Cedric");
  });

  it("records the preference type as a graph attribute", () => {
    const dislikesNetwork = createSnaNetwork(getHogwartsMembers(), "dislikes");

    expect(dislikesNetwork.getAttribute("typeOfPreference")).toBe("dislikes");
  });

  it("adds a directed edge from each member to each chosen member", () => {
    const likesNetwork = createSnaNetwork(getHogwartsMembers(), "likes");

    // The roster contains 38 directed likes in total.
    expect(likesNetwork.size).toBe(38);
    expect(likesNetwork.hasDirectedEdge("A", "B")).toBe(true);
    expect(likesNetwork.hasDirectedEdge("A", "C")).toBe(true);
    expect(likesNetwork.hasDirectedEdge("A", "E")).toBe(true);
    expect(likesNetwork.hasDirectedEdge("E", "I")).toBe(true);
    expect(likesNetwork.hasDirectedEdge("I", "A")).toBe(true);
    expect(likesNetwork.hasDirectedEdge("I", "F")).toBe(true);
    // E does not like B back, so the edge is one-way only.
    expect(likesNetwork.hasDirectedEdge("B", "E")).toBe(false);
  });

  it("marks mutual edges with isMutual and one-way edges without", () => {
    const likesNetwork = createSnaNetwork(getHogwartsMembers(), "likes");

    // A and B like each other, and A and E also like each other back.
    expect(likesNetwork.getEdgeAttribute("A", "B", "isMutual")).toBe(true);
    expect(likesNetwork.getEdgeAttribute("B", "A", "isMutual")).toBe(true);
    expect(likesNetwork.getEdgeAttribute("A", "E", "isMutual")).toBe(true);
  });

  it("weights each edge by how early the target appears in the source list", () => {
    expect(MAX_MEMBERS_COUNT).toBe(35);

    const members = [
      { id: "a", name: "a", likes: ["b", "c"], dislikes: ["c", "b"] },
      { id: "b", name: "b", likes: ["a"], dislikes: [] },
      { id: "c", name: "c", likes: [], dislikes: ["a"] },
    ];

    const likesNetwork = createSnaNetwork(members, "likes");
    const dislikesNetwork = createSnaNetwork(members, "dislikes");

    // First place weighs the full member cap; each later place weighs one less.
    expect(likesNetwork.getEdgeAttribute("a", "b", "weight")).toBe(MAX_MEMBERS_COUNT);
    expect(likesNetwork.getEdgeAttribute("a", "c", "weight")).toBe(MAX_MEMBERS_COUNT - 1);
    expect(likesNetwork.getEdgeAttribute("b", "a", "weight")).toBe(MAX_MEMBERS_COUNT);
    expect(dislikesNetwork.getEdgeAttribute("a", "c", "weight")).toBe(MAX_MEMBERS_COUNT);
    expect(dislikesNetwork.getEdgeAttribute("a", "b", "weight")).toBe(MAX_MEMBERS_COUNT - 1);
    expect(dislikesNetwork.getEdgeAttribute("c", "a", "weight")).toBe(MAX_MEMBERS_COUNT);
  });

  it("keeps the first listing when the same id is named twice", () => {
    const likesNetwork = createSnaNetwork(
      [
        { id: "a", name: "a", likes: ["b", "b"], dislikes: [] },
        { id: "b", name: "b", likes: [], dislikes: [] },
      ],
      "likes",
    );

    expect(likesNetwork.size).toBe(1);
    expect(likesNetwork.getEdgeAttribute("a", "b", "weight")).toBe(MAX_MEMBERS_COUNT);
  });

  it("builds an independent graph for the dislikes preference", () => {
    const dislikesNetwork = createSnaNetwork(getHogwartsMembers(), "dislikes");

    // The roster contains 30 directed dislikes in total.
    expect(dislikesNetwork.size).toBe(30);
    expect(dislikesNetwork.hasDirectedEdge("A", "F")).toBe(true);
    expect(dislikesNetwork.hasDirectedEdge("F", "A")).toBe(true);
    expect(dislikesNetwork.hasDirectedEdge("A", "E")).toBe(false);
    expect(dislikesNetwork.getAttribute("typeOfPreference")).toBe("dislikes");
  });

  it("drops a self-nomination and an unknown id instead of throwing", () => {
    const members = [
      { id: "a", name: "a", likes: ["a", "ghost", "b"], dislikes: [] },
      { id: "b", name: "b", dislikes: ["a"] },
    ];

    const likesNetwork = createSnaNetwork(members, "likes");
    const dislikesNetwork = createSnaNetwork(members, "dislikes");

    expect(likesNetwork.order).toBe(2);
    expect(likesNetwork.size).toBe(1);
    expect(likesNetwork.hasDirectedEdge("a", "b")).toBe(true);
    expect(likesNetwork.hasDirectedEdge("a", "a")).toBe(false);
    expect(dislikesNetwork.size).toBe(1);
    expect(dislikesNetwork.hasDirectedEdge("b", "a")).toBe(true);
  });

  it("returns a valid graphology DirectedGraph instance", () => {
    const likesNetwork = createSnaNetwork(getHogwartsMembers(), "likes");

    expect(likesNetwork).toBeInstanceOf(DirectedGraph);
  });
});
