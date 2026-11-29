// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { computeAsymmetricDyads, computeSymmetricDyads } from "./dyads.js";
import { computeClosedStructures } from "./closedStructures.js";
import { computeCliques } from "./cliques.js";
import {
  computeStrongComponentsWithReciprocalEdges,
  computeStrongComponents,
  computeWeakComponents,
} from "./connectedComponents.js";
import { computeLouvainCommunities } from "./louvain.js";
import { computeLeidenCommunities } from "./leiden.js";

/**
 * Compute the SNA structures of a directed preference graph.
 *
 * @param {import("graphology").DirectedGraph} graph - A preference graph built
 *   by `createSnaNetwork`.
 * @param {{ runs?: number, seed?: number, maxIterations?: number }} [options] -
 *   Community-detection options (`runs` restarts, `seed` for reproducible
 *   results, `maxIterations` to bound the Leiden runtime).
 * @returns {{
 *   asymmetricDyads: { structures: string[][] },
 *   symmetricDyads: { structures: string[][] },
 *   cliques: { structures: string[][] },
 *   strongComponentsWithReciprocalEdges: { structures: string[][] },
 *   strongComponents: { structures: string[][] },
 *   weakComponents: { structures: string[][] },
 *   louvainCommunities: { structures: string[][], modularity: number },
 *   leidenCommunities: { structures: string[][], modularity: number },
 *   closedStructures: Record<string, { structures: string[][] }>,
 * }} Full results plus closed subsets keyed by the original category names.
 */
export const getSnaStructures = (graph, options = {}) => {
  const categories = {
    asymmetricDyads: computeAsymmetricDyads(graph),
    symmetricDyads: computeSymmetricDyads(graph),
    cliques: computeCliques(graph),
    strongComponentsWithReciprocalEdges: computeStrongComponentsWithReciprocalEdges(graph),
    strongComponents: computeStrongComponents(graph),
    weakComponents: computeWeakComponents(graph),
    louvainCommunities: computeLouvainCommunities(graph, options),
    leidenCommunities: computeLeidenCommunities(graph, options),
  };
  const closedStructures = computeClosedStructures(graph, categories);
  return { ...categories, closedStructures };
};
