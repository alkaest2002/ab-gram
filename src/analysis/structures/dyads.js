// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { forEachMutualEdge } from "./base.js";

/**
 * Compute the asymmetric dyads: pairs of members with a one-way relationship.
 *
 * An asymmetric dyad is an unordered pair `[a, b]` such that exactly one of
 * `a → b` and `b → a` exists. `createSnaNetwork` marks every directed edge with
 * `isMutual` when its reverse edge exists, so each non-mutual, non-loop edge
 * represents exactly one asymmetric dyad.
 *
 * Unlike the symmetric dyads, the emitted pair is not sorted: it keeps the
 * direction of its edge, and the list follows the graph's edge order.
 *
 * @param {import("graphology").DirectedGraph} graph - A preference graph built by
 *   `createSnaNetwork` (likes or dislikes).
 * @returns {{ structures: string[][] }} The dyads, each a `[chooser, chosen]`
 *   pair.
 */
export const computeAsymmetricDyads = (graph) => {
  /** @type {string[][]} */
  const dyads = [];

  graph.forEachDirectedEdge((_edge, attributes, source, target) => {
    if (source !== target && !attributes.isMutual) {
      dyads.push([source, target]);
    }
  });

  return { structures: dyads };
};

/**
 * Compute the symmetric dyads: pairs of members with a bidirectional
 * relationship.
 *
 * A symmetric dyad is an unordered pair `[a, b]` such that both `a → b` and
 * `b → a` exist. `createSnaNetwork` flags every reciprocal edge with `isMutual`,
 * so a directed edge contributes a dyad when `isMutual` is set. Keeping only the
 * edge whose source sorts before its target guarantees each pair is emitted
 * exactly once, with a deterministic member order.
 *
 * @param {import("graphology").DirectedGraph} graph - A preference graph built by
 *   `createSnaNetwork` (likes or dislikes).
 * @returns {{ structures: string[][] }} The dyads, each an `[a, b]` pair.
 */
export const computeSymmetricDyads = (graph) => {
  /** @type {string[][]} */
  const dyads = [];

  forEachMutualEdge(graph, (source, target) => {
    // Source must sort before target to emit each pair exactly once.
    if (source < target) {
      dyads.push([source, target]);
    }
  });

  return { structures: dyads };
};

/**
 * Closed dyads: reciprocal pairs whose members nominate nobody else.
 *
 * Each member's only outgoing nomination is the other member of the pair.
 * Incoming nominations from outside the pair do not open it. The result keeps
 * the order of `symmetricDyads`.
 *
 * @param {import("graphology").DirectedGraph} graph - A preference graph built by
 *   `createSnaNetwork`.
 * @param {{ structures: string[][] }} [symmetricDyads] - Symmetric dyads of the
 *   same graph. Defaults to none, which yields no closed dyads.
 * @returns {{ structures: string[][] }} The closed pairs, each an `[a, b]` pair.
 */
export const computeClosedDyads = (graph, symmetricDyads = { structures: [] }) => ({
  structures: symmetricDyads.structures.filter(
    ([a, b]) => graph.outDegree(a) === 1 && graph.outDegree(b) === 1,
  ),
});
