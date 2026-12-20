// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { DirectedGraph } from "graphology";
import { connectedComponents, stronglyConnectedComponents } from "graphology-components";

import { filterBySize, forEachMutualEdge, sortStructures } from "./base.js";

/**
 * Strongly connected groups that can be traversed on reciprocal edges alone.
 *
 * One-way nominations are dropped before the search, so a chain of unreturned
 * preferences does not connect the group. "Strong" means every remaining
 * member can reach every other by a directed path. Only components of at least
 * `MIN_STRUCTURE_SIZE` members are returned.
 *
 * @param {import("graphology").DirectedGraph} graph - A preference graph built by
 *   `createSnaNetwork` (likes or dislikes).
 * @returns {{ structures: string[][] }} The components, each as a list of member ids.
 */
export const computeStrongComponentsWithReciprocalEdges = (graph) => {
  const reciprocal = new DirectedGraph({ allowSelfLoops: false });

  graph.forEachNode((node) => reciprocal.addNode(node));

  forEachMutualEdge(graph, (source, target) => {
    reciprocal.mergeDirectedEdge(source, target);
  });

  return {
    structures: sortStructures(filterBySize(stronglyConnectedComponents(reciprocal))),
  };
};

/**
 * Strongly connected components, following every directed edge.
 *
 * Two members are in the same component when each can reach the other by a
 * directed path (one-way nominations count). Only components of at least
 * `MIN_STRUCTURE_SIZE` members are returned.
 *
 * @param {import("graphology").DirectedGraph} graph - A preference graph (likes
 *   or dislikes).
 * @returns {{ structures: string[][] }} The components, each as a list of member ids.
 */
export const computeStrongComponents = (graph) => ({
  structures: sortStructures(filterBySize(stronglyConnectedComponents(graph))),
});

/**
 * Weakly connected components, ignoring edge direction.
 *
 * Two members are connected when a path exists after treating every nomination
 * as undirected, so a one-way chain still joins them. Only components of at
 * least `MIN_STRUCTURE_SIZE` members are returned.
 *
 * @param {import("graphology").DirectedGraph} graph - A preference graph (likes
 *   or dislikes).
 * @returns {{ structures: string[][] }} The components, each as a list of member ids.
 */
export const computeWeakComponents = (graph) => {
  const allComponents = connectedComponents(graph);
  const filteredComponents = filterBySize(allComponents);
  const structures = sortStructures(filteredComponents);
  return {
    structures,
  };
};
