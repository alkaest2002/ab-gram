// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import * as np from "numpy-ts";
import { describe, expect, it } from "vite-plus/test";
import { rankMetricColumns } from "@/analysis/common/statsHelpers.js";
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
    `inDegreeCentrality outDegreeCentrality degreeCentrality PageRank hitsAuthority hitsHub
    betweennessCentrality closenessCentrality closenessBroadcastCentrality bridgingCentrality
    localClustering coreNumber proximityToCentralNodes`,
  ],
  [
    "sna",
    "group",
    `numberOfNodes numberOfEdges numberOfMutualEdges numberOfMutualPairs
    minOutDegree Q1OutDegree medianOutDegree Q3OutDegree maxOutDegree IQROutDegree
    minInDegree Q1InDegree medianInDegree Q3InDegree maxInDegree IQRInDegree
    networkDensity networkCentralization networkReciprocity networkTransitivity networkFragmentation`,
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

  it("contains exactly the 55 expected IDs in their respective categories", () => {
    const metrics = getMetrics();
    expect(metrics).toHaveLength(55);
    for (const [source, type, ids] of categories) {
      const matches = metrics.filter((metric) => metric.source === source && metric.type === type);
      expect(new Set(matches.map(({ id }) => id)), `${source}/${type}`).toEqual(
        new Set(ids.split(/\s+/)),
      );
    }
  });

  it("preserves lookup order and repeated IDs", () => {
    const ids = ["networkDensity", "gp", "PageRank", "gp"];
    expect(getMetrics(ids).map((metric) => metric.id)).toEqual(ids);
  });

  it.each(["unknown", "toString"])("rejects unknown ID %s", (id) => {
    expect(() => getMetrics(["gp", id])).toThrow(RangeError);
  });
});

describe("rankMetricColumns", () => {
  it("uses rankDirection per column and leaves null directions unranked", () => {
    const values = np.array([
      [20, 20, 20],
      [30, 30, 30],
      [10, 10, 10],
    ]);
    const records = [{ rankDirection: "asc" }, { rankDirection: "desc" }, { rankDirection: null }];
    expect(rankMetricColumns(values, records).tolist()).toEqual([
      [2, 2, NaN],
      [3, 1, NaN],
      [1, 3, NaN],
    ]);
  });
});
