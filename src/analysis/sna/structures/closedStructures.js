// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { memberSetKey, MIN_STRUCTURE_SIZE } from "./base.js";

/**
 * Split the reported subgroups into closed and quasi-closed structures.
 *
 * A proper subgroup has at least `MIN_STRUCTURE_SIZE` members and leaves at
 * least one non-isolate outside it. Isolates cannot send or receive ties, so
 * a group that omits only them is not a proper subgroup of the active network.
 *
 * Classification uses outgoing nominations only:
 * - closed: none leave the group
 * - quasi-closed: exactly one leaves the group
 * Two or more external nominations are neither. Incoming ties from outside
 * are ignored, because closure is about the group's own outward reach.
 *
 * The same member set can appear in several categories and is classified once.
 * Community modularity describes a full partition and is not copied onto these
 * filtered subsets.
 *
 * @param {import("graphology").DirectedGraph} graph - The preference graph the
 *   categories were computed on.
 * @param {Record<string, { structures: string[][] }>} categories - Structure
 *   lists to scan. Extra fields (such as modularity) are ignored.
 * @returns {{ closedStructures: { structures: string[][] },
 *   quasiClosedStructures: { structures: string[][] } }}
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
  const countExternalTies = (group) => {
    const members = new Set(group);
    let count = 0;
    // Count edges, not distinct outsiders: two members choosing the same outsider
    // contribute two ties. Incoming ties are irrelevant. Stop at the second outgoing
    // tie because a count of 2 means “neither class”, not an exact total.
    const reachedLimit = (_edge, _attributes, _source, target) => {
      if (!members.has(target)) count += 1;
      return count === 2;
    };
    for (const node of group) {
      if (graph.someOutEdge(node, reachedLimit)) break;
    }

    return count;
  };

  const closedStructures = { structures: [] };
  const quasiClosedStructures = { structures: [] };
  const seen = new Set();
  for (const { structures } of Object.values(categories)) {
    for (const group of structures) {
      if (!isProper(group)) continue;
      const key = memberSetKey(group);
      if (seen.has(key)) continue;
      seen.add(key);
      const count = countExternalTies(group);
      if (count === 0) closedStructures.structures.push(group);
      else if (count === 1) quasiClosedStructures.structures.push(group);
    }
  }
  return { closedStructures, quasiClosedStructures };
};
