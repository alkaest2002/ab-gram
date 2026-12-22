// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import * as np from "numpy-ts";
import { connectedComponents } from "graphology-components";
import { toUndirected } from "graphology-operators";
import { simmelianStrength } from "graphology-metrics/edge";

//////////////////////////////////////////////////////////////////////////////////////////
// SNA GROUP-LEVEL METRICS
//////////////////////////////////////////////////////////////////////////////////////////

/**
 * Number of members (nodes) in the graph.
 *
 * Formula:
 *
 *   $$ N = |V| $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The number of nodes.
 */
export const computeNumberOfNodes = (graph) => graph.order;

/**
 * Number of directed preference edges in the graph.
 *
 * Formula:
 *
 *   $$ E = |\mathcal{E}| $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The number of directed edges.
 */
export const computeNumberOfEdges = (graph) => graph.size;

/**
 * Number of directed edges whose reverse edge also exists.
 *
 * A mutual pair (A↔B) contributes two mutual edges, one in each direction.
 *
 * Formula:
 *
 *   $$ E_{\leftrightarrow} = \sum_{(u,v)\in E} \mathbf{1}\big[(v,u)\in E\big] $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The number of mutual edges.
 */
export const computeNumberOfMutualEdges = (graph) => {
  let count = 0;
  graph.forEachDirectedEdge((edge, attributes, source, target) => {
    if (graph.hasDirectedEdge(target, source)) count += 1;
  });
  return count;
};

/**
 * Number of unordered pairs with an edge in both directions.
 *
 * A mutual pair contributes two mutual edges, one per direction, so the pair
 * count is exactly half the mutual-edge count.
 *
 * Formula:
 *
 *   $$ P_{\leftrightarrow} = \frac{E_{\leftrightarrow}}{2} $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The number of mutual pairs.
 */
export const computeNumberOfMutualPairs = (graph) => computeNumberOfMutualEdges(graph) / 2;

//////////////////////////////////////////////////////////////////////////////////////////
// DEGREE DISTRIBUTION SUMMARY STATISTICS
//////////////////////////////////////////////////////////////////////////////////////////

// These summarize the distribution of the raw in-/out-degree across every node
// (not the normalized centrality). Each returns a single number, and every
// statistic is `0` on an empty graph. The median and quartiles follow NumPy's
// default linear interpolation between the two nearest ranks.

/**
 * Raw in-/out-degree of every node, in `graph.nodes()` order.
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @param {"in" | "out"} direction - Which degree to read.
 * @returns {number[]} One degree per node.
 */
const nodeDegrees = (graph, direction) =>
  graph.nodes().map((node) => (direction === "in" ? graph.inDegree(node) : graph.outDegree(node)));

/**
 * Minimum out-degree across all nodes.
 *
 * Formula:
 *
 *   $$ d_{\text{out}}^{\min} = \min_i \sum_j a_{ij} $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The smallest out-degree.
 */
export const computeMinOutDegree = (graph) =>
  graph.order === 0 ? 0 : np.array(nodeDegrees(graph, "out"), "float64").min();

/**
 * Maximum out-degree across all nodes.
 *
 * Formula:
 *
 *   $$ d_{\text{out}}^{\max} = \max_i \sum_j a_{ij} $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The largest out-degree.
 */
export const computeMaxOutDegree = (graph) =>
  graph.order === 0 ? 0 : np.array(nodeDegrees(graph, "out"), "float64").max();

/**
 * Median out-degree across all nodes.
 *
 * Formula (linear interpolation between the two nearest ranks):
 *
 *   $$ d_{\text{out}}^{\mathrm{med}} = Q_{0.5}\!\left(\sum_j a_{ij}\right) $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The median out-degree.
 */
export const computeMedianOutDegree = (graph) =>
  graph.order === 0 ? 0 : np.array(nodeDegrees(graph, "out"), "float64").median();

/**
 * First quartile (Q1, the 25th percentile) of the out-degree distribution.
 *
 * Formula (linear interpolation between the two nearest ranks):
 *
 *   $$ d_{\text{out}}^{Q1} = Q_{0.25}\!\left(\sum_j a_{ij}\right) $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The first quartile of out-degrees.
 */
export const computeQ1OutDegree = (graph) =>
  graph.order === 0 ? 0 : np.array(nodeDegrees(graph, "out"), "float64").percentile(25);

/**
 * Third quartile (Q3, the 75th percentile) of the out-degree distribution.
 *
 * Formula (linear interpolation between the two nearest ranks):
 *
 *   $$ d_{\text{out}}^{Q3} = Q_{0.75}\!\left(\sum_j a_{ij}\right) $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The third quartile of out-degrees.
 */
export const computeQ3OutDegree = (graph) =>
  graph.order === 0 ? 0 : np.array(nodeDegrees(graph, "out"), "float64").percentile(75);

/**
 * Interquartile range (Q3 − Q1) of the out-degree distribution.
 *
 * Formula:
 *
 *   $$ \mathrm{IQR}_{\text{out}} = Q_{0.75}\!\left(\sum_j a_{ij}\right) - Q_{0.25}\!\left(\sum_j a_{ij}\right) $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The interquartile range of out-degrees.
 */
export const computeIQROutDegree = (graph) => {
  if (graph.order === 0) return 0;
  const degrees = np.array(nodeDegrees(graph, "out"), "float64");
  return degrees.percentile(75) - degrees.percentile(25);
};

/**
 * Minimum in-degree across all nodes.
 *
 * Formula:
 *
 *   $$ d_{\text{in}}^{\min} = \min_i \sum_j a_{ji} $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The smallest in-degree.
 */
export const computeMinInDegree = (graph) =>
  graph.order === 0 ? 0 : np.array(nodeDegrees(graph, "in"), "float64").min();

/**
 * Maximum in-degree across all nodes.
 *
 * Formula:
 *
 *   $$ d_{\text{in}}^{\max} = \max_i \sum_j a_{ji} $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The largest in-degree.
 */
export const computeMaxInDegree = (graph) =>
  graph.order === 0 ? 0 : np.array(nodeDegrees(graph, "in"), "float64").max();

/**
 * Median in-degree across all nodes.
 *
 * Formula (linear interpolation between the two nearest ranks):
 *
 *   $$ d_{\text{in}}^{\mathrm{med}} = Q_{0.5}\!\left(\sum_j a_{ji}\right) $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The median in-degree.
 */
export const computeMedianInDegree = (graph) =>
  graph.order === 0 ? 0 : np.array(nodeDegrees(graph, "in"), "float64").median();

/**
 * First quartile (Q1, the 25th percentile) of the in-degree distribution.
 *
 * Formula (linear interpolation between the two nearest ranks):
 *
 *   $$ d_{\text{in}}^{Q1} = Q_{0.25}\!\left(\sum_j a_{ji}\right) $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The first quartile of in-degrees.
 */
export const computeQ1InDegree = (graph) =>
  graph.order === 0 ? 0 : np.array(nodeDegrees(graph, "in"), "float64").percentile(25);

/**
 * Third quartile (Q3, the 75th percentile) of the in-degree distribution.
 *
 * Formula (linear interpolation between the two nearest ranks):
 *
 *   $$ d_{\text{in}}^{Q3} = Q_{0.75}\!\left(\sum_j a_{ji}\right) $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The third quartile of in-degrees.
 */
export const computeQ3InDegree = (graph) =>
  graph.order === 0 ? 0 : np.array(nodeDegrees(graph, "in"), "float64").percentile(75);

/**
 * Interquartile range (Q3 − Q1) of the in-degree distribution.
 *
 * Formula:
 *
 *   $$ \mathrm{IQR}_{\text{in}} = Q_{0.75}\!\left(\sum_j a_{ji}\right) - Q_{0.25}\!\left(\sum_j a_{ji}\right) $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The interquartile range of in-degrees.
 */
export const computeIQRInDegree = (graph) => {
  if (graph.order === 0) return 0;
  const degrees = np.array(nodeDegrees(graph, "in"), "float64");
  return degrees.percentile(75) - degrees.percentile(25);
};

/**
 * Compute the network centralization of a graph.
 *
 * Centralization measures how concentrated the nodes' centrality scores are
 * around the single most central node. It ranges from `0` (every node is
 * equally central, e.g. a fully symmetric graph) to `1` (all centrality
 * concentrated in one node, e.g. a star).
 *
 * Formally:
 *
 *   C = Σ (C_max - C_i) / (n - 1)²
 *
 *   $$ C = \frac{\sum_{i=1}^{n} (C_{\max} - C_i)}{(n - 1)^2} $$
 *
 * where `C_max` is the largest centrality score, `C_i` the score of node `i`,
 * `n` the number of nodes, and the sum runs over every node.
 *
 * The centrality used here is the in-degree: the number of members choosing
 * each member. In-degree centralization is normalized by `(n - 1)²` because a
 * star (one node receiving every choice) yields exactly `(n - 1)` differences
 * of size `(n - 1)`, and so reaches the maximum value `1`.
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The network centralization, in the range `[0, 1]`.
 */
export const computeNetworkCentralization = (graph) => {
  const n = graph.order;
  if (n < 2) return 0;

  // Compute the in-degree of each node
  const centralities = np.array(
    Array.from({ length: n }, (_, i) => graph.inDegree(graph.nodes()[i])),
    "float64",
  );

  // 1. Subtract the largest centrality (results in negative differences)
  // 2. Flip the sign with .negative() to make them positive
  // 3. Sum the NDArray into a primitive JS number
  const sumDiffs = centralities.subtract(centralities.max()).negative().sum();

  // 4. Return normalized centralization
  return sumDiffs / Math.pow(n - 1, 2);
};

/**
 * Compute the network transitivity (global clustering coefficient) of a graph.
 *
 * Transitivity measures how likely two neighbors of a node are themselves
 * connected, i.e. the tendency of the network to form closed triangles. It
 * ranges from `0` (no closed triads, e.g. a tree or star) to `1` (every
 * connected triple is closed, e.g. a clique).
 *
 * Formally:
 *
 *   T = 3 × (number of closed triads) / (number of connected triples)
 *
 *   $$ T = \frac{3\,t_{\triangle}}{\sum_{v \in V} \binom{d_v}{2}} $$
 *
 * A closed triad is a triangle: three nodes whose three pairwise edges all
 * exist. A connected triple is three nodes where at least two edges exist
 * (A-B and B-C, whether or not A-C exists). Each triangle contains three
 * connected triples, hence the factor 3.
 *
 * Because the graph is directed, transitivity is computed on its undirected
 * projection: two nodes are considered connected when an edge exists in either
 * direction.
 *
 * The closed-triad count is derived from the Simmelian strength of each edge
 * (the number of triangles an edge stands in), summed over every edge: the
 * total equals `3 ×` the number of triangles.
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The network transitivity, in the range `[0, 1]`.
 */
export const computeNetworkTransitivity = (graph) => {
  // Transitivity is a property of the undirected projection: two nodes are
  // connected when an edge exists in either direction, and a mutual pair is a
  // single tie. Casting to undirected merges those mutual pairs into one edge.
  const undirected = toUndirected(graph);

  // An edge's Simmelian strength is the number of triangles it stands in.
  // Summing them counts each triangle three times, which is the numerator of
  // the global transitivity formula above.
  const strengths = simmelianStrength(undirected);
  const closedTriples = Object.values(strengths).reduce((total, strength) => total + strength, 0);

  // Number of connected triples (2-paths): Σ C(deg, 2) over undirected degrees.
  let connectedTriples = 0;
  undirected.forEachNode((node) => {
    const degree = undirected.degree(node);
    if (degree >= 2) connectedTriples += (degree * (degree - 1)) / 2;
  });

  // Avoid a division by zero on graphs with no connected triples.
  if (connectedTriples === 0) return 0;

  return closedTriples / connectedTriples;
};

/**
 * Compute the network reciprocity of a directed graph.
 *
 * Reciprocity measures the tendency of directed edges to be reciprocated,
 * i.e., the proportion of edges that have a corresponding edge in the
 * opposite direction. It ranges from `0` (no reciprocal edges, e.g., a
 * strictly hierarchical network) to `1` (all edges are reciprocal, e.g., a
 * fully bidirectional network).
 *
 * Formally:
 *
 *   R = (number of reciprocated edges) / (total number of edges)
 *
 *   $$ R = \frac{\sum_{i,j} a_{ij}\,a_{ji}}{\sum_{i,j} a_{ij}} $$
 *
 * A reciprocated edge A→B is one where the reverse edge B→A also exists.
 * In a mutual pair A↔B, both directed edges are counted as reciprocated,
 * contributing 2 to the numerator.
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} The network reciprocity, in the range `[0, 1]`.
 */
export const computeNetworkReciprocity = (graph) => {
  // Total number of directed edges
  const totalEdges = graph.size;

  // Avoid division by zero on empty graphs
  if (totalEdges === 0) return 0;

  // Count edges that have a reciprocal edge in the opposite direction
  let reciprocatedEdges = 0;
  graph.forEachDirectedEdge((edge, attributes, source, target) => {
    if (graph.hasDirectedEdge(target, source)) {
      reciprocatedEdges += 1;
    }
  });

  return reciprocatedEdges / totalEdges;
};

/**
 * Compute the network density of a graph.
 *
 * Network density measures the proportion of possible edges that actually
 * exist. It ranges from `0` (no edges) to `1` (complete graph where every
 * node is connected to every other node).
 *
 * Formally:
 *
 *   For undirected: D = 2E / (N × (N - 1))
 *   For directed:   D = E / (N × (N - 1))
 *
 *   $$ D = \frac{E}{N(N-1)}\ \text{(directed)},\quad D = \frac{2E}{N(N-1)}\ \text{(undirected)} $$
 *
 * where E is the number of edges and N is the number of nodes.
 *
 * @param {import("graphology").default} graph - The graph to analyse.
 * @returns {number} The network density, in the range `[0, 1]`.
 */
export const computeNetworkDensity = (graph) => {
  const n = graph.order;
  const e = graph.size;

  // A graph must have at least 2 nodes to have possible edges
  if (n < 2) return 0;

  // Maximum possible edges depends on whether the graph is directed
  const maxEdges = graph.type === "directed" ? n * (n - 1) : (n * (n - 1)) / 2;

  return e / maxEdges;
};

/**
 * Fraction of distinct node pairs with no path between them when edge direction
 * is ignored. Each weakly connected component of size `s` contributes
 * `s * (s - 1)` connected ordered pairs out of `n * (n - 1)` possible pairs.
 *
 * Formula for `n >= 2`, where `s_i` is the size of the i-th component:
 *
 *   $$ F = 1 - \frac{\sum_i s_i(s_i - 1)}{n(n - 1)} $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} Fragmentation in `[0, 1]`, or `0` for fewer than two nodes.
 */
export const computeNetworkFragmentation = (graph) => {
  const n = graph.order;
  if (n < 2) return 0;

  const connectedPairs = connectedComponents(graph).reduce(
    (sum, component) => sum + component.length * (component.length - 1),
    0,
  );
  return 1 - connectedPairs / (n * (n - 1));
};

/**
 * Average inverse shortest-path length over all ordered node pairs.
 *
 * Unreachable pairs contribute `0` (`1 / ∞`). Distances are unweighted hop
 * counts along directed out-edges, so a complete digraph scores `1` and a
 * graph with no paths scores `0`.
 *
 * Formula for `n >= 2`, where `d(i, j)` is the directed distance from `i` to `j`:
 *
 *   $$ E = \frac{1}{n(n - 1)} \sum_{i \neq j} \frac{1}{d(i, j)} $$
 *
 * @param {import("graphology").DirectedGraph} graph - The graph to analyse.
 * @returns {number} Global efficiency in `[0, 1]`, or `NaN` for fewer than two nodes.
 */
export const computeGlobalEfficiency = (graph) => {
  const n = graph.order;
  if (n < 2) return NaN;

  let total = 0;

  graph.forEachNode((source) => {
    const dist = new Map([[source, 0]]);
    const queue = [source];

    for (let i = 0; i < queue.length; i++) {
      const node = queue[i];
      const d = dist.get(node);

      graph.forEachOutNeighbor(node, (neighbor) => {
        if (dist.has(neighbor)) return;
        dist.set(neighbor, d + 1);
        total += 1 / (d + 1);
        queue.push(neighbor);
      });
    }
  });

  return total / (n * (n - 1));
};
