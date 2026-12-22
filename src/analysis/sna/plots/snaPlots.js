// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import forceAtlas2 from "graphology-layout-forceatlas2";
import { palette } from "@/utils/palette.js";

//////////////////////////////////////////////////////////////////////////////////////////
// CONFIGURATION
//////////////////////////////////////////////////////////////////////////////////////////

// Canvas and drawing constants, all expressed in SVG user units (the viewBox).
const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 600;

// The report page is an A4 sheet, and the plot occupies the top of its content
// cell, so the band the SVG is letterboxed into is wider than it is tall
// (about 190mm by 145mm; see PageGroupMetrics / BasePage). Uniform scaling
// keeps angles, so a chord drawn at this slope in the square viewBox lies
// along that band's top-left to bottom-right diagonal on the page.
const LAYOUT_AREA_WIDTH = 190;
const LAYOUT_AREA_HEIGHT = 145;

// Breathing room kept between the drawn graph and the canvas edges.
const PADDING = 25;

// Node circles are "small": a fixed radius, with a label sized to fit inside.
const NODE_RADIUS = 12;
const LABEL_FONT_SIZE = 10;

// Edge strokes: mutual edges are drawn thicker than non-mutual ones.
const NON_MUTUAL_EDGE_WIDTH = 1;
const MUTUAL_EDGE_WIDTH = 4;

// Arrowhead: a light open chevron (no filled triangle), pointing at the target.
const ARROW_SIZE = 6;
const ARROW_STROKE_WIDTH = 1;

// Spacing between consecutive isolated nodes, horizontally and vertically.
const ISOLATED_GAP = 8;

// Member ids inside a node are canvas, for contrast against the colored circle.
const NODE_LABEL_COLOR = palette.canvas;

// Isolated nodes are drawn in ink, with no preference color of their own.
const ISOLATED_NODE_COLOR = palette.ink;

// Dimmed (de-emphasized) arrowhead markers are transparent. The dimmed edge
// line itself is hidden via `.is-dimmed { opacity: 0 }` (see `useSvgHighlight`),
// and a transparent marker ensures the arrowhead never shows either.
const DIMMED_COLOR = "transparent";

// SVG marker IDs share the document namespace, but the report and regeneration
// workers have separate module instances and counters.
const markerNamespace = crypto.getRandomValues(new Uint32Array(4)).join("-");
let markerCounter = 0;

//////////////////////////////////////////////////////////////////////////////////////////
// FORCEATLAS2 LAYOUT
//////////////////////////////////////////////////////////////////////////////////////////

// Number of ForceAtlas2 iterations run to settle the initial node coordinates.
const ITERATIONS = 500;

// Controls repulsion strength. Higher values push nodes further apart, giving a
// more spread-out layout with clearer clusters; lower values give a denser, more
// compact graph. Usually the first setting to tweak (raise it for larger graphs,
// e.g. 2 to 10 or more).
const SCALING_RATIO = 0.6;

// Pulls every node toward the center of the layout. Without it, disconnected
// components drift off to infinity. Higher values keep the graph compact and
// centered, but too much squashes the structure and hides clusters.
const GRAVITY = 1.1;

// Changes how gravity scales: instead of weakening as nodes near the center,
// the pull grows with distance from the center. Useful for keeping disconnected
// components close together, but makes the layout more compact (so pair it with
// a higher scalingRatio).
const STRONG_GRAVITY_MODE = false;

//////////////////////////////////////////////////////////////////////////////////////////
// COORDINATE NORMALIZATION
//////////////////////////////////////////////////////////////////////////////////////////

/**
 * Smallest turn that lays the longest node chord on the layout area's
 * top-left to bottom-right diagonal.
 *
 * The longest diagonal of the plot is the chord between its two furthest
 * nodes. A chord has no preferred direction, so the smaller of the two turns
 * is kept. Positive angles turn clockwise, matching the canvas (y grows
 * downward).
 *
 * @param {{x: number, y: number}[]} points - Raw force-layout positions.
 * @returns {number} The signed turn in radians, within `[-π/2, π/2]`, or `0`
 *   when no chord exists.
 */
const turnOntoLayoutDiagonal = (points) => {
  let best = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      const x = points[j].x - points[i].x;
      const y = points[j].y - points[i].y;
      const length = x * x + y * y;
      if (length > best) {
        best = length;
        dx = x;
        dy = y;
      }
    }
  }
  if (best === 0) return 0;

  // Heading of the layout diagonal, in the same clockwise convention.
  const target = Math.atan2(LAYOUT_AREA_HEIGHT, LAYOUT_AREA_WIDTH);
  // `(-PI, PI]`: adding a turn of PI is the same chord, reversed.
  const delta = Math.atan2(
    Math.sin(target - Math.atan2(dy, dx)),
    Math.cos(target - Math.atan2(dy, dx)),
  );
  const reversed = delta > 0 ? delta - Math.PI : delta + Math.PI;
  return Math.abs(reversed) < Math.abs(delta) ? reversed : delta;
};

/**
 * Build a function that maps a node's raw force-layout coordinates onto the SVG
 * canvas.
 *
 * The force layout works in its own (arbitrary, possibly negative) coordinate
 * space, so its positions cannot be used directly as SVG coordinates. This
 * helper first turns the layout so its longest chord follows the diagonal of
 * the (wider than tall) area the plot is shown in, then fits the bounding box
 * of the turned nodes into the canvas while preserving the aspect ratio: it
 * scales uniformly and centers the result.
 *
 * @param {import("graphology").DirectedGraph} graph - The graph, whose nodes
 *   hold `x`/`y` attributes produced by the force layout.
 * @param {string[]} nodes - The nodes whose positions are normalized (the
 *   connected members; isolated members are placed in a separate plot).
 * @returns {(node: string) => {x: number, y: number}} A mapper from a node id
 *   to its normalized SVG coordinates.
 */
const buildCoordinateMapper = (graph, nodes) => {
  // A graph with no connected nodes has nothing to fit; the mapper is unused
  // in that case, but still returns a well-defined (centered) point.
  if (nodes.length === 0) {
    return () => ({ x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 });
  }

  const points = nodes.map((node) => ({
    x: graph.getNodeAttribute(node, "x"),
    y: graph.getNodeAttribute(node, "y"),
  }));

  // Turn about the centroid. Coordinates stay on the graph (not the SVG), so
  // node labels are not rotated with the drawing.
  const turn = turnOntoLayoutDiagonal(points);
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const originX = points.reduce((sum, point) => sum + point.x, 0) / points.length;
  const originY = points.reduce((sum, point) => sum + point.y, 0) / points.length;
  const turned = points.map((point) => ({
    x: originX + (point.x - originX) * cos - (point.y - originY) * sin,
    y: originY + (point.x - originX) * sin + (point.y - originY) * cos,
  }));

  // Bounding box of the turned layout positions.
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  turned.forEach((point) => {
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  });

  const rawWidth = maxX - minX;
  const rawHeight = maxY - minY;

  // Area available to the connected graph: the canvas minus the padding.
  const availableWidth = CANVAS_WIDTH - 2 * PADDING;
  const availableHeight = CANVAS_HEIGHT - 2 * PADDING;

  // Uniform scale: the largest that fits both axes, so the aspect ratio of the
  // force layout is preserved. `Infinity` guards degenerate axes (all nodes
  // sharing a single x or y coordinate).
  const scale =
    rawWidth === 0 && rawHeight === 0
      ? 1
      : Math.min(
          rawWidth === 0 ? Infinity : availableWidth / rawWidth,
          rawHeight === 0 ? Infinity : availableHeight / rawHeight,
        );

  // Center the scaled content in the available area.
  const offsetX = (CANVAS_WIDTH - rawWidth * scale) / 2 - minX * scale;
  const offsetY = (CANVAS_HEIGHT - rawHeight * scale) / 2 - minY * scale;

  const byNode = new Map(nodes.map((node, index) => [node, turned[index]]));
  return (node) => {
    const point = byNode.get(node);
    return {
      x: point.x * scale + offsetX,
      y: point.y * scale + offsetY,
    };
  };
};

//////////////////////////////////////////////////////////////////////////////////////////
// SVG STRING HELPERS
//////////////////////////////////////////////////////////////////////////////////////////

/**
 * Escape a value for safe interpolation into XML/SVG markup.
 *
 * @param {string|number} value - The text to escape (e.g. a member id).
 * @returns {string} The XML-escaped text.
 */
const escapeXml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

/**
 * Format a numeric SVG coordinate for output (two decimals is far more precise
 * than the canvas resolution requires).
 *
 * @param {number} value - The raw coordinate.
 * @returns {string} The rounded coordinate.
 */
const formatCoordinate = (value) => String(Math.round(value * 100) / 100);

//////////////////////////////////////////////////////////////////////////////////////////
// DRAWING
//////////////////////////////////////////////////////////////////////////////////////////

/**
 * Compute the visible endpoints of an edge.
 *
 * The line is shortened by `radius` on both sides so it stops at the boundary
 * of the source and target circles instead of running underneath them. The
 * arrowhead (when present) then sits exactly on the target circle's edge.
 *
 * When the centers are no more than `2 * radius` apart (touching, overlapping
 * or coincident circles) nothing is left to shorten, so the unshortened
 * center-to-center segment is returned instead.
 *
 * @param {{x: number, y: number}} from - Source node center.
 * @param {{x: number, y: number}} to - Target node center.
 * @param {number} radius - Node radius, in SVG user units.
 * @returns {{x1: number, y1: number, x2: number, y2: number}} The edge endpoints.
 */
const computeEdgeEndpoints = (from, to, radius) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);

  // Coincident (or nearly coincident) nodes have no direction to shorten along;
  // keep the edge between their centers so it stays visible under the nodes.
  if (length === 0 || length <= 2 * radius) {
    return { x1: from.x, y1: from.y, x2: to.x, y2: to.y };
  }

  const ux = dx / length;
  const uy = dy / length;

  return {
    x1: from.x + ux * radius,
    y1: from.y + uy * radius,
    x2: to.x - ux * radius,
    y2: to.y - uy * radius,
  };
};

/**
 * Build the SVG markup for an arrowhead marker definition.
 *
 * @param {string} id - The marker id.
 * @param {string} color - The stroke color for the arrowhead.
 * @returns {string} A `<marker>` SVG element.
 */
const arrowMarker = (id, color) =>
  `<marker id='${id}' markerWidth='${ARROW_SIZE}' markerHeight='${ARROW_SIZE}' refX='${ARROW_SIZE}' refY='${ARROW_SIZE / 2}' viewBox='0 0 ${ARROW_SIZE} ${ARROW_SIZE}' orient='auto'>` +
  `<path d='M0,0 L${ARROW_SIZE},${ARROW_SIZE / 2} L0,${ARROW_SIZE}' fill='none' stroke='${color}' stroke-width='${ARROW_STROKE_WIDTH}' stroke-linecap='round'></path>` +
  `</marker>`;

/**
 * Build the markup for a single node: a small, fully colored circle with its
 * member id centered inside.
 *
 * The label is written as a raw text node (no `<tspan>`) and centered
 * horizontally with `text-anchor: middle` and vertically with
 * `dominant-baseline: central`, so it sits at the exact circle center.
 *
 * @param {number} x - Horizontal center of the node.
 * @param {number} y - Vertical center of the node.
 * @param {string} label - The member id to display.
 * @param {string} fillColor - The circle's fill color.
 * @returns {string} The node's SVG markup.
 */
const nodeMarkup = (x, y, label, fillColor) =>
  `<circle r='${NODE_RADIUS}' fill='${fillColor}' cx='${formatCoordinate(x)}' cy='${formatCoordinate(y)}' data-node='${escapeXml(label)}'></circle>` +
  `<text font-size='${LABEL_FONT_SIZE}' text-anchor='middle' x='${formatCoordinate(x)}' y='${formatCoordinate(y)}' dominant-baseline='central' fill='${NODE_LABEL_COLOR}' data-node='${escapeXml(label)}'>${escapeXml(label)}</text>`;

/**
 * Build the isolated members' plot dynamically.
 *
 * Isolated members are laid out in rows that wrap once the canvas width is
 * reached, so any number of them can be accommodated. The returned `height`
 * is the vertical space the plot occupies, and `render` returns the SVG markup
 * drawn using the container's local coordinates (its origin).
 *
 * @param {string[]} isolatedNodes - The ids of the isolated members.
 * @returns {{height: number, render: () => string}} The plot's height and a
 *   function that returns its SVG markup.
 */
const buildIsolatedNodesPlot = (isolatedNodes) => {
  if (isolatedNodes.length === 0) {
    return { height: 0, render: () => "" };
  }

  // Most circles (plus their gaps) that fit across the available width.
  const nodesPerRow = Math.max(
    1,
    Math.floor((CANVAS_WIDTH - 2 * PADDING + ISOLATED_GAP) / (NODE_RADIUS * 2 + ISOLATED_GAP)),
  );
  const rows = Math.ceil(isolatedNodes.length / nodesPerRow);

  // Top/bottom padding plus one node band per row and a gap between rows.
  const height = 2 * PADDING + rows * (NODE_RADIUS * 2) + (rows - 1) * ISOLATED_GAP;

  /**
   * Render the isolated members' SVG markup in the plot's local coordinates.
   *
   * @returns {string} The SVG markup for every isolated member, joined into a
   *   single string.
   */
  const render = () =>
    isolatedNodes
      .map((node, index) => {
        const row = Math.floor(index / nodesPerRow);
        const col = index % nodesPerRow;
        const x = PADDING + NODE_RADIUS + col * (NODE_RADIUS * 2 + ISOLATED_GAP);
        const y = PADDING + NODE_RADIUS + row * (NODE_RADIUS * 2 + ISOLATED_GAP);
        return nodeMarkup(x, y, node, ISOLATED_NODE_COLOR);
      })
      .join("");

  return { height, render };
};

/**
 * Build the SVG plot of a single preference graph.
 *
 * @param {import("graphology").DirectedGraph} graph - A preference graph built
 *   by `createSnaNetwork` (tagged with its `typeOfPreference`).
 * @param {string} accentColor - The accent color used for nodes and edges.
 * @param {object} [config] - Extra ForceAtlas2 options spread over the
 *   defaults below, so a supplied key (including `iterations`) overrides its
 *   default, except `getEdgeWeight`, which is always 1. The merge is shallow: a supplied `settings` object replaces the
 *   module's `settings` as a whole, and any setting it omits falls back to the
 *   library default, not to `SCALING_RATIO`/`GRAVITY`/`STRONG_GRAVITY_MODE`.
 * @returns {{typeOfPreference: string, accentColor: string, svg: string}}
 *   The plot's preference type, accent color, and serialized SVG markup.
 */
const buildPlot = (graph, accentColor, config = {}) => {
  // Settle the random starting layout with ForceAtlas2. This updates each
  // node's `x`/`y` attributes in place. The layout runs with the module-level
  // defaults (the `SCALING_RATIO`/`GRAVITY`/`STRONG_GRAVITY_MODE` settings
  // above), then the caller's `config` is merged last so it takes precedence.

  const baseConfig = {
    settings: {
      scalingRatio: SCALING_RATIO,
      gravity: GRAVITY,
      strongGravityMode: STRONG_GRAVITY_MODE,
    },
  };

  // Edges carry a nomination-rank `weight` for the metrics. ForceAtlas2 would
  // read it as attraction and as node mass, pulling an earlier nomination
  // tighter and giving its endpoints more inertia. The layout stays unweighted:
  // every edge weighs 1. Set after `config` so a caller cannot turn the rank on.
  forceAtlas2.assign(graph, {
    iterations: ITERATIONS,
    ...baseConfig,
    ...config,
    getEdgeWeight: () => 1,
  });

  // Split members: isolated nodes have no edge at all and are drawn in a
  // separate plot stacked below the connected graph.
  /** @type {string[]} */
  const connected = [];
  /** @type {string[]} */
  const isolated = [];
  graph.forEachNode((node) => {
    (graph.degree(node) === 0 ? isolated : connected).push(node);
  });

  // Build the isolated plot first: its height sets the total SVG height.
  const isolatedPlot = buildIsolatedNodesPlot(isolated);

  // Transparent background and no border: the root SVG carries no fill, stroke
  // or border, and no background rectangle is added. Its height is the sum of
  // the connected graph and the isolated plot (when present).
  const totalHeight = CANVAS_HEIGHT + isolatedPlot.height;
  const markerId = `arrow-${markerNamespace}-${markerCounter++}`;
  const accentMarkerId = `${markerId}-accent`;
  const dimmedMarkerId = `${markerId}-dimmed`;
  const warnMarkerId = `${markerId}-warn`;

  /** @type {string[]} */
  const parts = [];

  parts.push(
    `<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' version='1.1' width='${CANVAS_WIDTH}' height='${totalHeight}' viewBox='0 0 ${CANVAS_WIDTH} ${totalHeight}' data-accent-marker='${accentMarkerId}' data-dimmed-marker='${dimmedMarkerId}' data-warn-marker='${warnMarkerId}'>`,
  );

  // Arrowhead markers for non-mutual edges: an accent-colored one for the
  // default state, a warn one for colored nodes, and a dimmed one for
  // CSS-driven de-emphasis. All are open chevrons (no filled triangle).
  parts.push(
    `<defs>${arrowMarker(accentMarkerId, accentColor)}${arrowMarker(warnMarkerId, palette.warn)}${arrowMarker(dimmedMarkerId, DIMMED_COLOR)}</defs>`,
  );

  const toSvg = buildCoordinateMapper(graph, connected);

  // Draw edges first so the nodes are painted on top of them.
  graph.forEachDirectedEdge((edge, attributes, source, target) => {
    const from = toSvg(source);
    const to = toSvg(target);
    const { x1, y1, x2, y2 } = computeEdgeEndpoints(from, to, NODE_RADIUS);

    // Mutual edges are thicker and plain; non-mutual edges are thinner and
    // carry a light arrowhead pointing at their target. `data-mutual` lets the
    // Legami tab highlight one kind of edge without rebuilding the SVG.
    const width = attributes.isMutual ? MUTUAL_EDGE_WIDTH : NON_MUTUAL_EDGE_WIDTH;
    const markerEnd = attributes.isMutual ? "" : ` marker-end='url(#${accentMarkerId})'`;
    const mutual = attributes.isMutual ? "true" : "false";

    parts.push(
      `<line x1='${formatCoordinate(x1)}' y1='${formatCoordinate(y1)}' x2='${formatCoordinate(x2)}' y2='${formatCoordinate(y2)}' stroke='${accentColor}' stroke-width='${width}'${markerEnd} data-source='${escapeXml(source)}' data-mutual='${mutual}'></line>`,
    );
  });

  // Connected members: small colored circles labelled with their member id.
  connected.forEach((node) => {
    const { x, y } = toSvg(node);
    parts.push(nodeMarkup(x, y, node, accentColor));
  });

  // Isolated members: an ink-colored plot stacked below the connected graph, drawn
  // into a group translated down by the connected graph's height.
  if (isolatedPlot.height > 0) {
    parts.push(`<g transform='translate(0, ${CANVAS_HEIGHT})'>`);
    parts.push(isolatedPlot.render());
    parts.push(`</g>`);
  }

  parts.push(`</svg>`);

  return {
    typeOfPreference: graph.getAttribute("typeOfPreference"),
    accentColor,
    svg: parts.join(""),
  };
};

//////////////////////////////////////////////////////////////////////////////////////////
// EXPORTS
//////////////////////////////////////////////////////////////////////////////////////////

/**
 * Build an SVG plot for a single preference graph.
 *
 * The graph is expected to carry an initial random layout (see
 * `createSnaNetwork`). Its nodes are first repositioned with
 * `graphology-layout-forceatlas2`, then rendered into SVG markup: the connected
 * members become accent-colored circles (labelled with their member id) joined
 * by accent-colored edges, mutual edges drawn thicker and without arrowheads and
 * non-mutual edges thinner with a light chevron arrowhead pointing at their
 * target. Isolated members are drawn in ink (`palette.ink`) in a plot stacked
 * vertically below the connected graph. Every node carries a `data-node` attribute and every edge
 * a `data-source` attribute plus `data-mutual` (`true` when the reverse edge
 * exists), so emphasis, coloring and edge highlighting can be driven by CSS
 * class toggling without re-rendering the SVG.
 *
 * The SVG is built as a plain string (no DOM access), so it can run both in the
 * browser main thread and inside a Web Worker, where `document` is unavailable.
 *
 * @param {import("graphology").DirectedGraph} graph - A preference graph built
 *   by `createSnaNetwork` (tagged with its `typeOfPreference`).
 * @param {string} accentColor - The accent color used for nodes and edges.
 * @param {object} [config] - Extra ForceAtlas2 options shallowly merged over
 *   the defaults: a supplied `settings` object replaces the default `settings`
 *   as a whole (see `buildPlot`).
 * @returns {Array<{typeOfPreference: string, accentColor: string, svg: string}>}
 *   An array containing the single plot, which exposes the preference type, the
 *   accent color used, and the serialized SVG markup.
 */
export const getSnaPlot = (graph, accentColor, config = {}) => {
  return [buildPlot(graph, accentColor, config)];
};
