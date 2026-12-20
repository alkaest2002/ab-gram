// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { describe, expect, it } from "vite-plus/test";
import { formatMetricHeading, getMetrics } from "@/analysis/analysisRegistry.js";

const FIELDS = ["id", "label", "extendedLabel", "source", "type", "shouldRank", "rankDirection"];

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
  ["edges", "dyad", "typeI typeII typeIII typeIV typeV typeVI"],
  ["structures", "dyad", "asymmetricDyads symmetricDyads closedDyads"],
  [
    "structures",
    "structure",
    `cliques weakComponents strongComponents strongComponentsWithReciprocalEdges
    louvainCommunities leidenCommunities quasiClosedStructures closedStructures`,
  ],
];

describe("metric registry", () => {
  it("exposes exactly the catalog fields, in catalog order", () => {
    for (const metric of getMetrics()) {
      expect(Reflect.ownKeys(metric), metric.id).toEqual(FIELDS);
    }
  });

  it("contains exactly the 74 expected IDs in their respective categories", () => {
    const metrics = getMetrics();
    expect(metrics).toHaveLength(74);
    for (const [source, type, ids] of categories) {
      const matches = metrics.filter((metric) => metric.source === source && metric.type === type);
      expect(new Set(matches.map(({ id }) => id)), `${source}/${type}`).toEqual(
        new Set(ids.split(/\s+/)),
      );
    }
  });

  it("ranks a column exactly when shouldRank is set", () => {
    for (const metric of getMetrics()) {
      const ranked = metric.rankDirection === "asc" || metric.rankDirection === "desc";
      expect(metric.shouldRank, metric.id).toBe(ranked);
    }
  });

  it("leaves edge types and structures unranked", () => {
    const unranked = getMetrics().filter(
      (metric) => metric.source === "edges" || metric.source === "structures",
    );
    expect(
      unranked.every((metric) => metric.shouldRank === false && metric.rankDirection === null),
    ).toBe(true);
  });

  it("preserves lookup order and repeated IDs", () => {
    const ids = ["networkDensity", "gp", "pageRank", "typeI", "gp"];
    expect(getMetrics(ids).map((metric) => metric.id)).toEqual(ids);
  });

  it.each(["unknown", "toString"])("rejects unknown ID %s", (id) => {
    expect(() => getMetrics(["gp", id])).toThrow(RangeError);
  });

  it("joins the short code and the Italian name, and omits a missing code", () => {
    const [typed, cohesion] = getMetrics(["typeI", "cohesion"]);
    expect(formatMetricHeading(typed)).toBe("T1 - Scelte reciproche");
    expect(formatMetricHeading(cohesion)).toBe("Indice di coesione");
  });
});
