// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { memberSetKey } from "./base.js";

/**
 * Keep proper subgroups with no outgoing ties to nonmembers.
 * Modularity describes a full partition, so it is not copied to a filtered subset.
 * @param {import("graphology").DirectedGraph} graph
 * @param {Record<string, { structures: string[][] }>} categories
 * @returns {Record<string, { structures: string[][] }>}
 */
export const computeClosedStructures = (graph, categories) => {
  // The whole network is trivially closed: there is no outside node to reach.
  // Exclude it from every category before inspecting any ties.
  const properCategories = Object.entries(categories).map(([key, { structures }]) => ({
    key,
    groups: structures.filter((group) => group.length < graph.order),
  }));

  // Closure depends on membership, not category or member order. Cache both true
  // and false for this call only: the same members may have different ties in another graph.
  const closureByMembers = new Map();
  const isClosed = (group) => {
    const key = memberSetKey(group);
    const cached = closureByMembers.get(key);
    if (cached !== undefined) return cached;

    const members = new Set(group);
    const isMember = (neighbor) => members.has(neighbor);
    // An outsider may point into the group. Only a tie from a member to an outsider opens it.
    const closed = group.every((node) => graph.everyOutNeighbor(node, isMember));
    closureByMembers.set(key, closed);
    return closed;
  };

  return Object.fromEntries(
    properCategories.map(({ key, groups }) => [key, { structures: groups.filter(isClosed) }]),
  );
};
