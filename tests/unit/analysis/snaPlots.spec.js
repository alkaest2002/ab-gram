// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { describe, it, expect, vi } from "vite-plus/test";

// `snaPlots` builds its SVG as a plain string (no DOM), so it runs in Node and
// inside a Web Worker alike. We only stub the force layout: `createSnaNetwork`
// already assigns a random layout, so a no-op keeps the test fast and
// deterministic while still leaving valid `x`/`y` coordinates in place.
const forceAtlasAssign = vi.hoisted(() => vi.fn());
vi.mock("graphology-layout-forceatlas2", () => ({
  default: { assign: forceAtlasAssign },
}));

import { palette } from "@/utils/palette.js";
import { createSnaNetwork } from "@/analysis/sna/snaBase.js";
import { getSnaPlot } from "@/analysis/sna/plots/snaPlots.js";

const makeMember = (id, likes = [], dislikes = []) => ({
  id,
  name: id,
  likes,
  dislikes,
});

describe("getSnaPlot", () => {
  it("returns a single plot for the likes network", () => {
    const members = [makeMember("a", ["b"]), makeMember("b", ["a"])];
    const likesNetwork = createSnaNetwork(members, "likes");

    const plots = getSnaPlot(likesNetwork, palette.accent);

    expect(plots).toHaveLength(1);
    expect(plots[0].typeOfPreference).toBe("likes");
    expect(plots[0].accentColor).toBe(palette.accent);
    expect(plots[0].svg).toContain("<svg");
    expect(plots[0].svg).toContain("</svg>");
  });

  it("carries the network's preference type and accent color", () => {
    const members = [makeMember("a", [], ["b"]), makeMember("b", [], ["a"])];
    const dislikesNetwork = createSnaNetwork(members, "dislikes");

    const plots = getSnaPlot(dislikesNetwork, palette.reject);

    expect(plots).toHaveLength(1);
    expect(plots[0].typeOfPreference).toBe("dislikes");
    expect(plots[0].accentColor).toBe(palette.reject);
    expect(plots[0].svg).toContain("<svg");
    expect(plots[0].svg).toContain("</svg>");
  });

  it("renders a node per member and an edge per directed preference", () => {
    const members = [makeMember("a", ["b"]), makeMember("b", ["a"])];
    const likesNetwork = createSnaNetwork(members, "likes");

    const plots = getSnaPlot(likesNetwork, palette.accent);
    const svg = plots[0].svg;

    // Two members => two circles and two labels.
    expect(svg.match(/<circle /g)).toHaveLength(2);
    expect(svg.match(/<text /g)).toHaveLength(2);

    // Two directed preferences => two edges (both mutual here).
    expect(svg.match(/<line /g)).toHaveLength(2);

    // The arrowhead markers are always declared (accent + dimmed).
    expect(svg).toContain("<marker ");
    expect(svg).toContain("<defs>");
  });

  it("stamps data-node on nodes and data-source on edges for CSS emphasis", () => {
    const members = [makeMember("a", ["b"]), makeMember("b", ["a"]), makeMember("c", ["a"])];
    const likesNetwork = createSnaNetwork(members, "likes");

    const plots = getSnaPlot(likesNetwork, palette.accent);
    const svg = plots[0].svg;

    // Every connected node has data-node on both its circle and text.
    expect(svg.match(/data-node='a'/g).length).toBeGreaterThanOrEqual(2);
    expect(svg.match(/data-node='b'/g).length).toBeGreaterThanOrEqual(2);
    expect(svg.match(/data-node='c'/g).length).toBeGreaterThanOrEqual(2);

    // Every edge carries data-source matching its source node, and data-mutual
    // so the Legami tab can tell reciprocal edges from one-way ones.
    expect(svg).toContain("data-source='a'");
    expect(svg).toContain("data-source='b'");
    expect(svg).toContain("data-source='c'");
    // a ↔ b is mutual; c → a is not.
    expect(svg).toContain("data-source='a' data-mutual='true'");
    expect(svg).toContain("data-source='b' data-mutual='true'");
    expect(svg).toContain("data-source='c' data-mutual='false'");

    // The SVG root carries marker ids so Vue can swap them.
    expect(svg).toMatch(/data-accent-marker='[^']+'/);
    expect(svg).toMatch(/data-dimmed-marker='[^']+'/);
    expect(svg).toMatch(/data-warn-marker='[^']+'/);
  });

  it("keeps marker references distinct across report and regeneration workers", async () => {
    const members = [makeMember("a", ["b"], ["b"]), makeMember("b")];
    const markerIds = [];
    for (const [type, color] of [
      ["likes", palette.accent],
      ["dislikes", palette.reject],
    ]) {
      // A fresh module instance models each worker starting its own counter.
      vi.resetModules();
      const { getSnaPlot: buildWorkerPlot } = await import("@/analysis/sna/plots/snaPlots.js");
      const [{ svg }] = buildWorkerPlot(createSnaNetwork(members, type), color);
      const [, accent] = svg.match(/data-accent-marker='([^']+)'/);
      const [, dimmed] = svg.match(/data-dimmed-marker='([^']+)'/);
      const [, warn] = svg.match(/data-warn-marker='([^']+)'/);
      expect(svg).toContain(`marker-end='url(#${accent})'`);
      expect(svg).toMatch(new RegExp(`<marker id='${accent}'[^>]*><path[^>]*stroke='${color}'`));
      expect(svg).toContain(`<marker id='${dimmed}'`);
      expect(svg).toContain(`<marker id='${warn}'`);
      markerIds.push(accent, dimmed, warn);
    }
    expect(new Set(markerIds).size).toBe(6);
  });

  it("declares both accent and dimmed arrowhead markers", () => {
    const members = [makeMember("a", ["b"]), makeMember("b")];
    const likesNetwork = createSnaNetwork(members, "likes");

    const plots = getSnaPlot(likesNetwork, palette.accent);
    const svg = plots[0].svg;

    // Three markers: accent, warn (colored nodes), and transparent (dimmed
    // edges are hidden entirely, so the arrowhead must be invisible too).
    expect(svg.match(/<marker /g)).toHaveLength(3);
    expect(svg).toContain(`stroke='${palette.accent}'`);
    expect(svg).toContain(`stroke='${palette.warn}'`);
    expect(svg).toContain("stroke='transparent'");
  });

  it("lays the longest node chord along the wide layout diagonal", () => {
    const members = [makeMember("a", ["b"]), makeMember("b", ["c"]), makeMember("c", ["a"])];
    const network = createSnaNetwork(members, "likes");
    // A tall chord: without the turn it would run top to bottom, across the
    // short axis of the page band the plot is letterboxed into.
    network.setNodeAttribute("a", "x", 0);
    network.setNodeAttribute("a", "y", 0);
    network.setNodeAttribute("b", "x", 0);
    network.setNodeAttribute("b", "y", 100);
    network.setNodeAttribute("c", "x", 1);
    network.setNodeAttribute("c", "y", 50);

    const svg = getSnaPlot(network, palette.accent)[0].svg;
    const centers = [...svg.matchAll(/cx='([^']+)' cy='([^']+)'/g)].map((match) => ({
      x: Number(match[1]),
      y: Number(match[2]),
    }));

    let dx = 0;
    let dy = 0;
    let best = 0;
    for (let i = 0; i < centers.length; i += 1) {
      for (let j = i + 1; j < centers.length; j += 1) {
        const x = centers[j].x - centers[i].x;
        const y = centers[j].y - centers[i].y;
        const length = x * x + y * y;
        if (length > best) {
          best = length;
          dx = x;
          dy = y;
        }
      }
    }

    // Page band is wider than tall (~190mm by 145mm), so its top-left to
    // bottom-right diagonal climbs less steeply than 45 degrees. The chord has
    // no preferred end, so either sign of the slope matches.
    // Coordinates are rounded to two decimals in the SVG, so the slope is
    // only exact to about that resolution.
    expect(Math.abs(dy / dx)).toBeCloseTo(145 / 190, 3);
  });

  it("lays the graph out without the nomination-rank edge weight", () => {
    const members = [makeMember("a", ["b", "c"]), makeMember("b"), makeMember("c")];
    forceAtlasAssign.mockClear();

    getSnaPlot(createSnaNetwork(members, "likes"), palette.accent, {
      getEdgeWeight: () => 35,
    });

    const options = forceAtlasAssign.mock.calls.at(-1)[1];
    expect(options.getEdgeWeight(null, { weight: 35 })).toBe(1);
    expect(options.getEdgeWeight(null, { weight: 1 })).toBe(1);
  });
});
