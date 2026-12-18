// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { reverse } from "graphology-operators";
import { coreNumber } from "graphology-cores";
import {
  degree,
  inDegree,
  outDegree,
  closeness,
  betweenness,
  pagerank,
  hits,
} from "graphology-metrics/centrality";

//////////////////////////////////////////////////////////////////////////////////////////
// SNA INDIVIDUAL-LEVEL METRICS
//////////////////////////////////////////////////////////////////////////////////////////

/**
 * In-degree centrality of every node (the normalized number of incoming edges).
 *
 * Formula:
 *
 *   $$ C_D^{\text{in}}(i) = \frac{d_{\text{in}}(i)}{n - 1} $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {Record<string, number>} Node id -> in-degree centrality.
 */
export const computeInDegreeCentrality = (graph) => inDegree(graph);

/**
 * Out-degree centrality of every node (the normalized number of outgoing edges).
 *
 * Formula:
 *
 *   $$ C_D^{\text{out}}(i) = \frac{d_{\text{out}}(i)}{n - 1} $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {Record<string, number>} Node id -> out-degree centrality.
 */
export const computeOutDegreeCentrality = (graph) => outDegree(graph);

/**
 * Degree centrality of every node (the normalized total number of edges).
 *
 * Formula:
 *
 *   $$ C_D(i) = \frac{d(i)}{n - 1} $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {Record<string, number>} Node id -> degree centrality.
 */
export const computeDegreeCentrality = (graph) => degree(graph);

/**
 * Closeness centrality of every node.
 *
 * Formula:
 *
 *   $$ C_C(i) = \frac{|R_i|}{n-1} \cdot \frac{|R_i|}{\sum_{j \in R_i} d(j,i)} $$
 *
 * where `R_i` contains the other nodes that can reach `i` and `d(j,i)` is
 * the shortest distance from `j` to `i`. The Wasserman–Faust factor is the
 * fraction of other nodes that can reach `i`. An empty `R_i` yields zero.
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {Record<string, number>} Node id -> closeness centrality.
 */
export const computeClosenessCentrality = (graph) => closeness(graph, { wassermanFaust: true });

/**
 * Outbound (broadcast) closeness: how readily each node can reach others.
 * Incoming paths in the reversed graph are outgoing paths in the original,
 * so the same Wasserman–Faust correction applies without changing the input.
 * `S_i` is the set of other nodes reachable from `i` and `d(i, j)` the shortest
 * directed distance from `i` to `j`. An empty `S_i` yields zero.
 *
 * Formula:
 *
 *   $$ BD(i) = \frac{|S_i|}{n-1} \cdot \frac{|S_i|}{\sum_{j \in S_i} d(i,j)} $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {Record<string, number>} Node id -> outbound closeness centrality.
 */
export const computeBroadcastClosenessCentrality = (graph) =>
  computeClosenessCentrality(reverse(graph));

/**
 * Betweenness centrality of every node.
 *
 * A path's length is the sum of inverse nomination weights, not a hop count.
 * graphology would otherwise read `weight` as a cost, which would make an
 * earlier listing a longer step. A missing weight is one hop.
 *
 * Formula:
 *
 *   $$ C_B(i) = \frac{\sum_{s,t \ne i,\;s \ne t,\;\sigma_{st}>0} \frac{\sigma_{st}(i)}{\sigma_{st}}}{(n-1)(n-2)} $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {Record<string, number>} Node id -> normalized directed betweenness (zero for n < 3).
 */
export const computeBetweennessCentrality = (graph) =>
  betweenness(graph, {
    getEdgeWeight: (_edge, attributes) => 1 / (attributes.weight || 1),
  });

/**
 * PageRank score of every node.
 *
 * `w_{ji}` is the rank weight of the nomination from `j` to `i` and
 * `s_{\text{out}}(j)` is the sum of `j`'s outgoing weights, so an earlier listing
 * carries more of the nominator's score than a later one.
 *
 * Formula:
 *
 *   $$ PR(i) = \frac{1 - \alpha}{n} + \alpha \sum_{j \in \text{In}(i)} PR(j)\frac{w_{ji}}{s_{\text{out}}(j)} + \frac{\alpha}{n}\sum_{j:\,s_{\text{out}}(j)=0} PR(j),\quad \alpha = 0.85 $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {Record<string, number>} Node id -> PageRank score.
 */
export const computePageRank = (graph) => pagerank(graph);

/**
 * Compute HITS scores for every node, falling back to sentinel scores when the
 * power iteration cannot produce a result.
 *
 * Each term is scaled by the nomination's rank weight `w`, so an earlier
 * listing contributes more than a later one.
 *
 * Formula:
 *
 *   $$ a(i) \propto \sum_{j \in \text{In}(i)} w_{ji}\, h(j),\qquad h(i) \propto \sum_{j \in \text{Out}(i)} w_{ij}\, a(j) $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {{ authorities: Record<string, number>, hubs: Record<string, number> }}
 *   Authority and hub scores each sum to one on convergence. For an edgeless
 *   graph every score is `NaN`; on non-convergence every score is `NaN`.
 */
export const computeHits = (graph) => {
  const nodes = graph.nodes();

  // HITS's power iteration does not converge on a graph without edges, so
  // report NaN authority/hub scores there instead of throwing.
  if (graph.size === 0) {
    return {
      authorities: Object.fromEntries(nodes.map((node) => [node, NaN])),
      hubs: Object.fromEntries(nodes.map((node) => [node, NaN])),
    };
  }

  try {
    return hits(graph);
  } catch (error) {
    if (error.message !== "graphology-metrics/centrality/hits: failed to converge.") throw error;
    // NaN is the fallback. Do not log: this runs in the report worker.
    return {
      authorities: Object.fromEntries(nodes.map((node) => [node, NaN])),
      hubs: Object.fromEntries(nodes.map((node) => [node, NaN])),
    };
  }
};

/**
 * Highest k for which each node belongs to a subgraph with minimum total
 * degree k. Both directions of a reciprocal nomination count. `H_k` is the
 * largest subgraph in which every node has total degree at least `k`.
 *
 * Formula:
 *
 *   $$ CN(i) = \max\{ k : i \in H_k \} $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {Record<string, number>} Core number by node.
 */
export const computeCoreNumber = (graph) => coreNumber(graph);

/**
 * Local clustering coefficient of every node in the undirected projection.
 * As in network transitivity, a reciprocal pair counts as a single tie.
 *
 * Formula:
 *
 *   $$ C(i) = \frac{2 T_i}{k_i(k_i - 1)} $$
 *
 * Here `k_i` counts distinct neighbors and `T_i` counts unordered pairs of
 * those neighbors connected in either direction. Fewer than two neighbors
 * yields NaN because there are no neighbor pairs.
 *
 * @param {import("graphology").DirectedGraph} graph - A loop-free preference graph.
 * @returns {Record<string, number>} Node id -> local clustering coefficient in [0, 1], or NaN if undefined.
 */
export const computeLocalClustering = (graph) => {
  const scores = Object.create(null);
  graph.forEachNode((node) => {
    const neighbors = graph.neighbors(node);
    const k = neighbors.length;
    let closed = 0;
    for (let i = 0; i < k; i++) {
      for (let j = i + 1; j < k; j++) {
        if (graph.areNeighbors(neighbors[i], neighbors[j])) closed++;
      }
    }
    scores[node] = k < 2 ? NaN : (2 * closed) / (k * (k - 1));
  });
  return scores;
};

/**
 * Valente & Fujimoto (2010) bridging score, using unweighted directed paths.
 * Cohesion is the mean reciprocal distance over all ordered pairs of distinct
 * nodes; unreachable pairs contribute zero. Each score is the average loss
 * of cohesion when one incident link is removed, counting both directions.
 *
 *   $$ C(G) = \frac{1}{n(n-1)} \sum_{s \ne t} \frac{1}{d(s,t)} $$
 *
 *   $$ B(i) = \frac{1}{k_i} \sum_{e \ni i} [C(G) - C(G-e)] $$
 *
 * Self-loops are ignored. Nodes with fewer than two distinct neighbors score
 * zero. Computing cohesion requires one all-sources BFS per link plus the baseline.
 *
 * @param {import("graphology").DirectedGraph} graph - A directed graph without parallel edges.
 * @returns {Record<string, number>} Node id -> raw bridging score.
 */
export const computeValenteFujimotoBridging = (graph) => {
  const nodes = graph.nodes();
  const nodeCount = nodes.length;
  const scores = Object.create(null);
  for (const node of nodes) scores[node] = 0;
  if (nodeCount < 3) return scores;

  // Outgoing neighbours, once, so each cohesion BFS does not walk the graph API.
  const outgoingNeighbors = new Map(nodes.map((node) => [node, []]));
  graph.forEachEdge((_edge, _attributes, source, target) => {
    if (source !== target) outgoingNeighbors.get(source).push(target);
  });

  // Skipping one ordered link simulates deletion without changing the graph or its reverse link.
  const computeCohesion = (excludedSource = null, excludedTarget = null) => {
    let reciprocalDistanceSum = 0;
    for (const source of nodes) {
      const distanceFromSource = new Map([[source, 0]]);
      const queue = [source];
      for (let head = 0; head < queue.length; head++) {
        const currentNode = queue[head];
        const nextDistance = distanceFromSource.get(currentNode) + 1;
        for (const neighbor of outgoingNeighbors.get(currentNode)) {
          if (currentNode === excludedSource && neighbor === excludedTarget) continue;
          if (distanceFromSource.has(neighbor)) continue;
          // BFS first reaches each neighbor by a shortest path; unreachable nodes add nothing.
          distanceFromSource.set(neighbor, nextDistance);
          queue.push(neighbor);
          reciprocalDistanceSum += 1 / nextDistance;
        }
      }
    }
    return reciprocalDistanceSum / (nodeCount * (nodeCount - 1));
  };

  // Compute the baseline cohesion once, then compute the cohesion loss for each link.
  const baselineCohesion = computeCohesion();

  // For each link, add its cohesion loss to both incident nodes' scores.
  for (const [source, targets] of outgoingNeighbors) {
    for (const target of targets) {
      const cohesionLoss = baselineCohesion - computeCohesion(source, target);
      scores[source] += cohesionLoss;
      scores[target] += cohesionLoss;
    }
  }

  // Average the cohesion loss over each node's incident links, counting both directions.
  for (const node of nodes) {
    // A reciprocal pair counts as one neighbor for eligibility but two links for averaging.
    const distinctNeighbors = graph.neighbors(node).filter((other) => other !== node);
    scores[node] =
      distinctNeighbors.length < 2 ? 0 : scores[node] / graph.degreeWithoutSelfLoops(node);
  }

  return scores;
};

/**
 * Compute the fewest directed hops from each node to any central node.
 * Each metric contributes up to three centers with the highest finite scores;
 * ties are broken by graph node order.
 *
 * For the set of selected centers $C$, let $d_G(v,c)$ be the directed shortest-path
 * length from $v$ to $c$ (infinite if unreachable). The reported distance is
 *
 * $$ D_C(v) = \begin{cases}
 *   \min_{c \in C} d_G(v,c) & \text{if some center is reachable from } v, \\
 *   \mathrm{NaN} & \text{otherwise.}
 * \end{cases} $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @param {Array<Record<string, number>>} centralityScores - One node ID to score map per metric.
 * @returns {Record<string, number>} Distance by node ID: 0 for centers, NaN if no center is reachable.
 */
export const computeProximityToCentralNodes = (graph, centralityScores) => {
  const nodes = graph.nodes();
  // The cutoff is per metric, not global. Stable sorting breaks ties in graph node order.
  const centers = new Set(
    centralityScores.flatMap((scores) =>
      nodes
        .filter((node) => Number.isFinite(scores[node]))
        .sort((a, b) => scores[b] - scores[a])
        .slice(0, 3),
    ),
  );

  // Start all centers at distance zero so the first visit gives the minimum over all centers.
  const queue = [...centers];
  const distances = new Map(queue.map((node) => [node, 0]));

  // Follow incoming edges: if u → v, then u can reach the same center as v in one more hop.
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i];
    for (const predecessor of graph.inNeighbors(node)) {
      if (distances.has(predecessor)) continue;
      distances.set(predecessor, distances.get(node) + 1);
      queue.push(predecessor);
    }
  }

  // An unvisited node has no path to any center, including when no metric has a finite score.
  return Object.fromEntries(nodes.map((node) => [node, distances.get(node) ?? NaN]));
};
