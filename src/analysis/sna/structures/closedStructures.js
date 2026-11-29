// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { memberSetKey, MIN_STRUCTURE_SIZE } from "./base.js";

/**
 * Classify proper subgroups by outgoing ties to nonmembers: zero (closed) or one (quasi-closed).
 * Modularity describes a full partition, so it is not copied to a filtered subset.
 * @param {import("graphology").DirectedGraph} graph
 * @param {Record<string, { structures: string[][] }>} categories
 * @returns {{ closedStructures: Record<string, { structures: string[][] }>,
 *   quasiClosedStructures: Record<string, { structures: string[][] }> }}
 */
export const computeClosedStructures = (graph, categories) => {
  // Isolates cannot send or receive ties. Leaving only isolates outside a group
  // therefore does not make it a proper subgroup of the active network.
  const active = new Set();
  graph.forEachNode((node) => {
    if (graph.degree(node) > 0) active.add(node);
  });
  const isProper = (group) => {
    if (group.length < MIN_STRUCTURE_SIZE) return false;
    if (group.length < active.size) return true;
    return group.filter((node) => active.has(node)).length < active.size;
  };
  const properCategories = Object.entries(categories).map(([key, { structures }]) => ({
    key,
    groups: structures.filter(isProper),
  }));

  // A clique and a component can contain the same members in different orders.
  // Share their result within this call, but never across graphs with different ties.
  const countsByMembers = new Map();
  const countExternalTies = (group) => {
    const key = memberSetKey(group);
    const cached = countsByMembers.get(key);
    if (cached !== undefined) return cached;

    const members = new Set(group);
    let count = 0;
    // Count edges, not distinct outsiders: two members choosing the same outsider
    // contribute two ties. Incoming ties are irrelevant. Stop at the second outgoing
    // tie because a cached count of 2 means “neither class”, not an exact total.
    const reachedLimit = (_edge, _attributes, _source, target) => {
      if (!members.has(target)) count += 1;
      return count === 2;
    };
    for (const node of group) {
      if (graph.someOutEdge(node, reachedLimit)) break;
    }
    countsByMembers.set(key, count);
    return count;
  };

  const closedStructures = {};
  const quasiClosedStructures = {};
  for (const { key, groups } of properCategories) {
    const closed = [];
    const quasiClosed = [];
    for (const group of groups) {
      const count = countExternalTies(group);
      if (count === 0) closed.push(group);
      else if (count === 1) quasiClosed.push(group);
    }
    closedStructures[key] = { structures: closed };
    quasiClosedStructures[key] = { structures: quasiClosed };
  }
  return { closedStructures, quasiClosedStructures };
};
