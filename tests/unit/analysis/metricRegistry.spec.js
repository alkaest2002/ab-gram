// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { describe, expect, it } from "vite-plus/test";
import { getMetrics } from "@/analysis/common/metricsRegistry.js";

const categories = [
  ["moreno", "individual", "gp gr rp rr mp mr im bl ei or ai ii ss bns mls"],
  [
    "moreno",
    "group",
    `cohesion cohesionTypeII conflict conflictTypeII positiveReciprocity negativeReciprocity`,
  ],
  [
    "sna",
    "individual",
    `inDegreeCentrality outDegreeCentrality degreeCentrality pageRank hitsAuthority hitsHub
    betweennessCentrality closenessCentrality closenessBroadcastCentrality bridgingCentrality
    localClustering burtConstraint coreNumber proximityToCentralNodes`,
  ],
  [
    "sna",
    "group",
    `numberOfNodes numberOfEdges numberOfMutualEdges numberOfMutualPairs
    minOutDegree Q1OutDegree medianOutDegree Q3OutDegree maxOutDegree IQROutDegree
    minInDegree Q1InDegree medianInDegree Q3InDegree maxInDegree IQRInDegree
    networkDensity networkCentralization networkReciprocity networkTransitivity networkFragmentation
    globalEfficiency`,
  ],
];

describe("metric registry", () => {
  it("exposes exactly six fields on every definition", () => {
    for (const metric of getMetrics()) {
      expect(new Set(Reflect.ownKeys(metric)), metric.id).toEqual(
        new Set(["extendedLabel", "id", "label", "rankDirection", "source", "type"]),
      );
    }
  });

  it("contains exactly the 57 expected IDs in their respective categories", () => {
    const metrics = getMetrics();
    expect(metrics).toHaveLength(57);
    for (const [source, type, ids] of categories) {
      const matches = metrics.filter((metric) => metric.source === source && metric.type === type);
      expect(new Set(matches.map(({ id }) => id)), `${source}/${type}`).toEqual(
        new Set(ids.split(/\s+/)),
      );
    }
  });

  it("preserves lookup order and repeated IDs", () => {
    const ids = ["networkDensity", "gp", "pageRank", "gp"];
    expect(getMetrics(ids).map((metric) => metric.id)).toEqual(ids);
  });

  it.each(["unknown", "toString"])("rejects unknown ID %s", (id) => {
    expect(() => getMetrics(["gp", id])).toThrow(RangeError);
  });
});
