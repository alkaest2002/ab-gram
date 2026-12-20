// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * Metric ids shown on member report pages, in chip reading order.
 *
 * Ids are the case-sensitive keys of `METRICS_BY_ID`, in that catalog's order,
 * not the analysis column order. Moreno indices come first (`gp` through `ii`),
 * then SNA centralities. Sociometric status (`ss`), bonus (`bns`) and malus
 * (`mls`) are omitted; other report pages render those on their own. The
 * unlabeled SNA columns `outDegreeCentrality` and `degreeCentrality` are omitted
 * too.
 *
 * @type {readonly string[]}
 */
export const MEMBER_METRICS_IN_REPORT = Object.freeze([
  "gp",
  "gr",
  "rp",
  "rr",
  "mp",
  "mr",
  "im",
  "bl",
  "ei",
  "or",
  "ai",
  "ii",
  "inDegreeCentrality",
  "pageRank",
  "hitsAuthority",
  "hitsHub",
  "betweennessCentrality",
  "closenessCentrality",
  "closenessBroadcastCentrality",
  "bridgingCentrality",
  "localClustering",
  "burtConstraint",
  "coreNumber",
  "proximityToCentralNodes",
]);
