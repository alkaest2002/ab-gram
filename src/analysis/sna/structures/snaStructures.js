// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { computeAsymmetricDyads, computeClosedDyads, computeSymmetricDyads } from "./dyads.js";
import { computeClosedStructures } from "./closedStructures.js";
import { computeCliques } from "./cliques.js";
import {
  computeStrongComponentsWithReciprocalEdges,
  computeStrongComponents,
  computeWeakComponents,
} from "./connectedComponents.js";
import { computeLouvainCommunities } from "./louvain.js";
import { computeLeidenCommunities } from "./leiden.js";
import { RANDOM_SEED } from "./base.js";

/**
 * Count how many structures in each category contain each member.
 *
 * A structure credits every member it lists, once. `share` is that count
 * divided by the number of structures in the category, not by the member's
 * total memberships, so categories of different sizes stay comparable. An empty
 * category has share 0 rather than NaN.
 *
 * @param {string[]} memberIds
 * @param {Record<string, { structures?: string[][] }>} structures - Structure
 *   lists keyed by category name. Categories without a `structures` list are skipped.
 * @returns {Record<string, Record<string, { count: number, share: number }>>}
 *   `result[memberId][category].count` is how many of that category's structures
 *   list the member. `share` is `count` divided by the category's length, or 0
 *   when the category is empty.
 */
const computeMemberInStructures = (memberIds, structures) => {
  // Category names to iterate over, skipping the index itself and anything
  // that is not a structure list.
  const categoryNames = Object.keys(structures).filter((category) =>
    Array.isArray(structures[category]?.structures),
  );

  // One zeroed row per member, so members absent from every list are still reported.
  const result = Object.fromEntries(
    memberIds.map((memberId) => [
      memberId,
      Object.fromEntries(categoryNames.map((category) => [category, 0])),
    ]),
  );

  // Credit each listed member once per structure they belong to.
  for (const category of categoryNames) {
    for (const structure of structures[category].structures) {
      for (const memberId of structure) {
        if (Object.hasOwn(result, memberId)) result[memberId][category] += 1;
      }
    }
  }

  // Normalize by the category length, not by the member's total memberships.
  for (const counts of Object.values(result)) {
    for (const category of categoryNames) {
      const total = structures[category].structures.length;
      counts[category] = {
        count: counts[category],
        share: total === 0 ? 0 : counts[category] / total,
      };
    }
  }

  return result;
};

/**
 * Collect every reported subgroup of a directed preference graph.
 *
 * Dyads are unordered pairs: asymmetric (exactly one direction) and symmetric
 * (both). Cliques are maximal complete subgraphs of the undirected projection.
 * Strong components follow directed paths; the reciprocal variant follows only
 * mutual edges; weak components ignore direction. Louvain runs on the directed
 * graph, Leiden on its undirected projection, so the two modularities are not
 * comparable. Closed and quasi-closed structures are then derived from these
 * lists (see `closedStructures.js`), and closed dyads from the symmetric ones.
 * `memberInStructures` then indexes those lists by member.
 *
 * @param {import("graphology").DirectedGraph} graph - A preference graph built
 *   by `createSnaNetwork`.
 * @param {{ runs?: number, seed?: number, maxIterations?: number }} [options] -
 *   Community-detection options (`runs` restarts, `seed` for reproducible
 *   results, `maxIterations` to bound the Leiden runtime). `seed` defaults to
 *   `RANDOM_SEED`, so a repeated call on the same graph is deterministic.
 * @returns {{
 *   asymmetricDyads: { structures: string[][] },
 *   symmetricDyads: { structures: string[][] },
 *   cliques: { structures: string[][] },
 *   strongComponentsWithReciprocalEdges: { structures: string[][] },
 *   strongComponents: { structures: string[][] },
 *   weakComponents: { structures: string[][] },
 *   louvainCommunities: { structures: string[][], modularity: number },
 *   leidenCommunities: { structures: string[][], modularity: number },
 *   closedStructures: { structures: string[][] },
 *   quasiClosedStructures: { structures: string[][] },
 *   closedDyads: { structures: string[][] },
 *   memberInStructures: Record<string, Record<string, { count: number, share: number }>>,
 * }} Full results plus closed and quasi-closed subsets deduplicated across source categories.
 *   `memberInStructures[memberId][category]` is how many of that category's
 *   structures list the member (`count`) and that count's share of the category
 *   (`share`, or 0 when the category is empty).
 */
export const getSnaStructures = (graph, options = {}) => {
  const communityOptions = { seed: RANDOM_SEED, ...options };
  const categories = {
    asymmetricDyads: computeAsymmetricDyads(graph),
    symmetricDyads: computeSymmetricDyads(graph),
    cliques: computeCliques(graph),
    strongComponentsWithReciprocalEdges: computeStrongComponentsWithReciprocalEdges(graph),
    strongComponents: computeStrongComponents(graph),
    weakComponents: computeWeakComponents(graph),
    louvainCommunities: computeLouvainCommunities(graph, communityOptions),
    leidenCommunities: computeLeidenCommunities(graph, communityOptions),
  };
  const structures = {
    ...categories,
    ...computeClosedStructures(graph, categories),
    closedDyads: computeClosedDyads(graph, categories.symmetricDyads),
  };
  return {
    ...structures,
    memberInStructures: computeMemberInStructures(graph.nodes(), structures),
  };
};
