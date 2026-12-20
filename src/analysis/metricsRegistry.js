// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @typedef {object} MetricDefinition
 * @property {string} id - Case-sensitive analysis key.
 * @property {string | null} label - Short report code, or null if none exists.
 * @property {string} extendedLabel - Full Italian display name. No network suffix:
 *   the same id is computed for likes and dislikes where both graphs exist.
 * @property {"moreno" | "sna" | "edges" | "structures"} source - Module that produces it.
 * @property {"individual" | "dyad" | "structure" | "group"} type - Grain of the
 *   catalogued object, not of a number derived from it.
 * @property {boolean} shouldRank - True when members are compared on this column.
 *   Must be true exactly when `rankDirection` is `"asc"` or `"desc"`.
 * @property {"asc" | "desc" | null} rankDirection - Lowest first, highest first, or
 *   unranked. `rankColumns` reads this field; `null` leaves the column unranked.
 */

/**
 * Freeze one definition in catalog field order, and reject a row whose rank
 * flags disagree.
 *
 * `shouldRank: false` means `rankDirection` is `null`. `shouldRank: true` means
 * `"asc"` or `"desc"`. Group columns and `ss` stay ranked: `rankColumns` still
 * consumes their direction, and flipping it would turn those ranks into `NaN`.
 *
 * @param {MetricDefinition} definition
 * @returns {Readonly<MetricDefinition>}
 */
function defineMetric(definition) {
  const ranked = definition.rankDirection === "asc" || definition.rankDirection === "desc";
  if (definition.shouldRank !== ranked) {
    throw new Error(`Metric ${definition.id}: shouldRank must agree with rankDirection`);
  }
  return Object.freeze({
    id: definition.id,
    label: definition.label,
    extendedLabel: definition.extendedLabel,
    source: definition.source,
    type: definition.type,
    shouldRank: definition.shouldRank,
    rankDirection: definition.rankDirection,
  });
}

/**
 * Catalog of every metric, edge type, and structure the analysis exports and
 * the report names, keyed by the exact id.
 *
 * Ids are case-sensitive and must match the keys the producing module stacks
 * into. Catalog order is not page order and not column order: a page that
 * needs its own sequence passes ids to `getMetrics`. `label` is the short
 * report code, or `null` when the report has none. `{ count, share }` and
 * Louvain/Leiden `modularity` are not rows: they are projections of the
 * category they belong to.
 *
 * `proximityToCentralNodes` and `burtConstraint` are the ascending metrics — a
 * shorter hop count, and a lower Burt constraint, rank first.
 *
 * @type {Readonly<Record<string, Readonly<MetricDefinition>>>}
 */
export const METRICS_BY_ID = Object.freeze({
  // ---------------------------------------------------------------------------
  // Moreno individual indices. Counts come from the adjacency matrices; bns
  // and mls are order-weighted and cannot be recovered from those 0/1 matrices.
  // ---------------------------------------------------------------------------
  gp: defineMetric({
    id: "gp",
    label: "GP",
    extendedLabel: "Scelte espresse",
    source: "moreno",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  gr: defineMetric({
    id: "gr",
    label: "GR",
    extendedLabel: "Rifiuti espressi",
    source: "moreno",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  rp: defineMetric({
    id: "rp",
    label: "RP",
    extendedLabel: "Scelte ricevute",
    source: "moreno",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  rr: defineMetric({
    id: "rr",
    label: "RR",
    extendedLabel: "Rifiuti ricevuti",
    source: "moreno",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  mp: defineMetric({
    id: "mp",
    label: "MP",
    extendedLabel: "Scelte reciproche",
    source: "moreno",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  mr: defineMetric({
    id: "mr",
    label: "MR",
    extendedLabel: "Rifiuti reciproci",
    source: "moreno",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  im: defineMetric({
    id: "im",
    label: "IM",
    extendedLabel: "Impatto: RP + RR",
    source: "moreno",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  bl: defineMetric({
    id: "bl",
    label: "BL",
    extendedLabel: "Bilancio: RP - RR",
    source: "moreno",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  ei: defineMetric({
    id: "ei",
    label: "EI",
    extendedLabel: "Espressività: GP + GR",
    source: "moreno",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  or: defineMetric({
    id: "or",
    label: "OR",
    extendedLabel: "Orientamento: GP - GR",
    source: "moreno",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  ai: defineMetric({
    id: "ai",
    label: "AI",
    extendedLabel: "Indice di affiliazione: BL + OR",
    source: "moreno",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  ii: defineMetric({
    id: "ii",
    label: "II",
    extendedLabel: "Indice di influenza: RP + MP",
    source: "moreno",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  ss: defineMetric({
    id: "ss",
    label: null, // categorical code (0-8); the report names the status instead of printing a short code
    extendedLabel: "Status sociometrico",
    source: "moreno",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  bns: defineMetric({
    id: "bns",
    label: "BNS",
    extendedLabel: "Bonus (scelte ricevute)",
    source: "moreno",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  mls: defineMetric({
    id: "mls",
    label: "MLS",
    extendedLabel: "Malus (rifiuti ricevuti)",
    source: "moreno",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  // ---------------------------------------------------------------------------
  // Moreno group indices. Type I normalizes by possible pairs, type II by
  // the edges actually expressed.
  // ---------------------------------------------------------------------------
  cohesion: defineMetric({
    id: "cohesion",
    label: null,
    extendedLabel: "Indice di coesione",
    source: "moreno",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  cohesionTypeII: defineMetric({
    id: "cohesionTypeII",
    label: null,
    extendedLabel: "Indice di coesione di tipo II",
    source: "moreno",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  conflict: defineMetric({
    id: "conflict",
    label: null,
    extendedLabel: "Indice di conflitto",
    source: "moreno",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  conflictTypeII: defineMetric({
    id: "conflictTypeII",
    label: null,
    extendedLabel: "Indice di conflitto di tipo II",
    source: "moreno",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  positiveReciprocity: defineMetric({
    id: "positiveReciprocity",
    label: null,
    extendedLabel: "Indice di reciprocità positiva",
    source: "moreno",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  negativeReciprocity: defineMetric({
    id: "negativeReciprocity",
    label: null,
    extendedLabel: "Indice di reciprocità negativa",
    source: "moreno",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  // ---------------------------------------------------------------------------
  // SNA individual centralities. A likes and a dislikes graph each produce
  // the same columns; the report labels below name the likes reading.
  // ---------------------------------------------------------------------------
  inDegreeCentrality: defineMetric({
    id: "inDegreeCentrality",
    label: "DG",
    extendedLabel: "Centralità di grado in entrata (rete delle scelte)",
    source: "sna",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  outDegreeCentrality: defineMetric({
    id: "outDegreeCentrality",
    label: null,
    extendedLabel: "Centralità di grado in uscita",
    source: "sna",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  degreeCentrality: defineMetric({
    id: "degreeCentrality",
    label: null,
    extendedLabel: "Centralità di grado totale",
    source: "sna",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  pageRank: defineMetric({
    id: "pageRank",
    label: "PK",
    extendedLabel: "Centralità di PageRank (rete delle scelte)",
    source: "sna",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  hitsAuthority: defineMetric({
    id: "hitsAuthority",
    label: "HA",
    extendedLabel: "HITS autorità (rete delle scelte)",
    source: "sna",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  hitsHub: defineMetric({
    id: "hitsHub",
    label: "HU",
    extendedLabel: "HITS hub (rete delle scelte)",
    source: "sna",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  betweennessCentrality: defineMetric({
    id: "betweennessCentrality",
    label: "BT",
    extendedLabel: "Centralità di intermediazione (rete delle scelte)",
    source: "sna",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  closenessCentrality: defineMetric({
    id: "closenessCentrality",
    label: "CL",
    extendedLabel: "Centralità di vicinanza in entrata (rete delle scelte)",
    source: "sna",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  closenessBroadcastCentrality: defineMetric({
    id: "closenessBroadcastCentrality",
    label: "BD",
    extendedLabel: "Centralità di vicinanza in uscita (rete delle scelte)",
    source: "sna",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  bridgingCentrality: defineMetric({
    id: "bridgingCentrality",
    label: "BC",
    extendedLabel: "Centralità di ponte",
    source: "sna",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  localClustering: defineMetric({
    id: "localClustering",
    label: "LC",
    extendedLabel: "Coefficiente di clustering locale (rete delle scelte)",
    source: "sna",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  burtConstraint: defineMetric({
    id: "burtConstraint",
    label: "CT",
    extendedLabel: "Vincolo di Burt (rete delle scelte)",
    source: "sna",
    type: "individual",
    shouldRank: true,
    rankDirection: "asc",
  }),
  coreNumber: defineMetric({
    id: "coreNumber",
    label: "CN",
    extendedLabel: "Numero di coreness (rete delle scelte)",
    source: "sna",
    type: "individual",
    shouldRank: true,
    rankDirection: "desc",
  }),
  proximityToCentralNodes: defineMetric({
    id: "proximityToCentralNodes",
    label: "PC",
    extendedLabel: "Distanza minima da un nodo centrale lungo la direzione delle scelte",
    source: "sna",
    type: "individual",
    shouldRank: true,
    rankDirection: "asc",
  }),
  // ---------------------------------------------------------------------------
  // SNA group summaries: degree distribution, then whole-network indices.
  // ---------------------------------------------------------------------------
  numberOfNodes: defineMetric({
    id: "numberOfNodes",
    label: null,
    extendedLabel: "Membri",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  numberOfEdges: defineMetric({
    id: "numberOfEdges",
    label: null,
    extendedLabel: "Preferenze",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  numberOfMutualEdges: defineMetric({
    id: "numberOfMutualEdges",
    label: null,
    extendedLabel: "Preferenze reciproche",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  numberOfMutualPairs: defineMetric({
    id: "numberOfMutualPairs",
    label: null,
    extendedLabel: "Coppie reciproche",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  minOutDegree: defineMetric({
    id: "minOutDegree",
    label: null,
    extendedLabel: "Grado minimo in uscita",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  Q1OutDegree: defineMetric({
    id: "Q1OutDegree",
    label: null,
    extendedLabel: "Primo quartile del grado in uscita",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  medianOutDegree: defineMetric({
    id: "medianOutDegree",
    label: null,
    extendedLabel: "Grado mediano in uscita",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  Q3OutDegree: defineMetric({
    id: "Q3OutDegree",
    label: null,
    extendedLabel: "Terzo quartile del grado in uscita",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  maxOutDegree: defineMetric({
    id: "maxOutDegree",
    label: null,
    extendedLabel: "Grado massimo in uscita",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  IQROutDegree: defineMetric({
    id: "IQROutDegree",
    label: null,
    extendedLabel: "Intervallo interquartile del grado in uscita",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  minInDegree: defineMetric({
    id: "minInDegree",
    label: null,
    extendedLabel: "Grado minimo in entrata",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  Q1InDegree: defineMetric({
    id: "Q1InDegree",
    label: null,
    extendedLabel: "Primo quartile del grado in entrata",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  medianInDegree: defineMetric({
    id: "medianInDegree",
    label: null,
    extendedLabel: "Grado mediano in entrata",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  Q3InDegree: defineMetric({
    id: "Q3InDegree",
    label: null,
    extendedLabel: "Terzo quartile del grado in entrata",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  maxInDegree: defineMetric({
    id: "maxInDegree",
    label: null,
    extendedLabel: "Grado massimo in entrata",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  IQRInDegree: defineMetric({
    id: "IQRInDegree",
    label: null,
    extendedLabel: "Intervallo interquartile del grado in entrata",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  networkDensity: defineMetric({
    id: "networkDensity",
    label: null,
    extendedLabel: "Densità della rete",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  networkCentralization: defineMetric({
    id: "networkCentralization",
    label: null,
    extendedLabel: "Centralizzazione della rete",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  networkReciprocity: defineMetric({
    id: "networkReciprocity",
    label: null,
    extendedLabel: "Reciprocità della rete",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  networkTransitivity: defineMetric({
    id: "networkTransitivity",
    label: null,
    extendedLabel: "Transitività della rete",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  networkFragmentation: defineMetric({
    id: "networkFragmentation",
    label: null,
    extendedLabel: "Frammentazione della rete",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  globalEfficiency: defineMetric({
    id: "globalEfficiency",
    label: null,
    extendedLabel: "Efficienza globale della rete",
    source: "sna",
    type: "group",
    shouldRank: true,
    rankDirection: "desc",
  }),
  // ---------------------------------------------------------------------------
  // Relationship edge types. Each entry is the pair list, not the per-member
  // count or share derived from it.
  // ---------------------------------------------------------------------------
  typeI: defineMetric({
    id: "typeI",
    label: "T1",
    extendedLabel: "Scelte reciproche",
    source: "edges",
    type: "dyad",
    shouldRank: false,
    rankDirection: null,
  }),
  typeII: defineMetric({
    id: "typeII",
    label: "T2",
    extendedLabel: "Scelte non reciproche",
    source: "edges",
    type: "dyad",
    shouldRank: false,
    rankDirection: null,
  }),
  typeIII: defineMetric({
    id: "typeIII",
    label: "T3",
    extendedLabel: "Rifiuti non reciproci",
    source: "edges",
    type: "dyad",
    shouldRank: false,
    rankDirection: null,
  }),
  typeIV: defineMetric({
    id: "typeIV",
    label: "T4",
    extendedLabel: "Rifiuti reciproci",
    source: "edges",
    type: "dyad",
    shouldRank: false,
    rankDirection: null,
  }),
  typeV: defineMetric({
    id: "typeV",
    label: "T5",
    extendedLabel: "Scelte ricambiate da rifiuti",
    source: "edges",
    type: "dyad",
    shouldRank: false,
    rankDirection: null,
  }),
  typeVI: defineMetric({
    id: "typeVI",
    label: "T6",
    extendedLabel: "Preferenze intrapsichiche ambivalenti",
    source: "edges",
    type: "dyad",
    shouldRank: false,
    rankDirection: null,
  }),
  // ---------------------------------------------------------------------------
  // Structure categories. Dyads are pairs; every other category is a set of
  // at least three members. `modularity` stays on the community result.
  // ---------------------------------------------------------------------------
  asymmetricDyads: defineMetric({
    id: "asymmetricDyads",
    label: "DYA",
    extendedLabel: "Diadi asimmetriche",
    source: "structures",
    type: "dyad",
    shouldRank: false,
    rankDirection: null,
  }),
  symmetricDyads: defineMetric({
    id: "symmetricDyads",
    label: "DYS",
    extendedLabel: "Diadi simmetriche",
    source: "structures",
    type: "dyad",
    shouldRank: false,
    rankDirection: null,
  }),
  closedDyads: defineMetric({
    id: "closedDyads",
    label: "CD",
    extendedLabel: "Diadi chiuse",
    source: "structures",
    type: "dyad",
    shouldRank: false,
    rankDirection: null,
  }),
  cliques: defineMetric({
    id: "cliques",
    label: "CLQ",
    extendedLabel: "Clique",
    source: "structures",
    type: "structure",
    shouldRank: false,
    rankDirection: null,
  }),
  weakComponents: defineMetric({
    id: "weakComponents",
    label: "WCC",
    extendedLabel: "Componenti debolmente connesse",
    source: "structures",
    type: "structure",
    shouldRank: false,
    rankDirection: null,
  }),
  strongComponents: defineMetric({
    id: "strongComponents",
    label: "SCC",
    extendedLabel: "Componenti fortemente connesse",
    source: "structures",
    type: "structure",
    shouldRank: false,
    rankDirection: null,
  }),
  strongComponentsWithReciprocalEdges: defineMetric({
    id: "strongComponentsWithReciprocalEdges",
    label: "SCM",
    extendedLabel: "Componenti fortemente connesse con legami reciproci",
    source: "structures",
    type: "structure",
    shouldRank: false,
    rankDirection: null,
  }),
  louvainCommunities: defineMetric({
    id: "louvainCommunities",
    label: "LVN",
    extendedLabel: "Comunità di Louvain",
    source: "structures",
    type: "structure",
    shouldRank: false,
    rankDirection: null,
  }),
  leidenCommunities: defineMetric({
    id: "leidenCommunities",
    label: "LDN",
    extendedLabel: "Comunità di Leiden",
    source: "structures",
    type: "structure",
    shouldRank: false,
    rankDirection: null,
  }),
  quasiClosedStructures: defineMetric({
    id: "quasiClosedStructures",
    label: "QCS",
    extendedLabel: "Strutture quasi chiuse",
    source: "structures",
    type: "structure",
    shouldRank: false,
    rankDirection: null,
  }),
  closedStructures: defineMetric({
    id: "closedStructures",
    label: "CS",
    extendedLabel: "Strutture chiuse",
    source: "structures",
    type: "structure",
    shouldRank: false,
    rankDirection: null,
  }),
});

/**
 * Heading used where a page prints the short code and the Italian name together.
 *
 * `T1` + `Scelte reciproche` becomes `T1 - Scelte reciproche`. A null label
 * leaves the extended name alone.
 *
 * @param {Pick<MetricDefinition, "label" | "extendedLabel">} metric
 * @returns {string}
 */
export function formatMetricHeading({ label, extendedLabel }) {
  return label ? `${label} - ${extendedLabel}` : extendedLabel;
}

/**
 * Return a fresh array of immutable definitions. Without ids, return the whole
 * catalog; otherwise preserve the selection's order and duplicates. A null
 * label means the report has no short code; use extendedLabel for the name.
 *
 * Pass ids when a page needs its own order. Catalog order is not that order.
 *
 * @param {readonly string[]} [ids] - Case-sensitive IDs in the requested order.
 * @returns {Array<Readonly<MetricDefinition>>} A new array that callers can sort or chunk.
 * @throws {TypeError} If the supplied selection is not an array.
 * @throws {RangeError} If an entry is not a known metric ID.
 */
export function getMetrics(ids) {
  if (ids === undefined) return Object.values(METRICS_BY_ID);
  if (!Array.isArray(ids)) throw new TypeError("Expected an array of metric ids");
  return Array.from(ids, (id) => {
    if (typeof id !== "string" || !Object.hasOwn(METRICS_BY_ID, id)) {
      throw new RangeError(`Unknown metric id: ${String(id)}`);
    }
    return METRICS_BY_ID[id];
  });
}
