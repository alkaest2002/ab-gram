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
 * Collect every reported subgroup of a directed preference graph.
 *
 * Dyads are unordered pairs: asymmetric (exactly one direction) and symmetric
 * (both). Cliques are maximal complete subgraphs of the undirected projection.
 * Strong components follow directed paths; the reciprocal variant follows only
 * mutual edges; weak components ignore direction. Louvain runs on the directed
 * graph, Leiden on its undirected projection, so the two modularities are not
 * comparable. Closed and quasi-closed structures are then derived from these
 * lists (see `closedStructures.js`), and closed dyads from the symmetric ones.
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
 * }} Full results plus closed and quasi-closed subsets deduplicated across source categories.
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
  return {
    ...categories,
    ...computeClosedStructures(graph, categories),
    closedDyads: computeClosedDyads(graph, categories.symmetricDyads),
  };
};
