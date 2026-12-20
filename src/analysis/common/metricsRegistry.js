// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @typedef {object} MetricDefinition
 * @property {string} id - Case-sensitive analysis column ID.
 * @property {"moreno" | "sna"} source - Analysis that produces the metric.
 * @property {"individual" | "group"} type - Unit being measured.
 * @property {"asc" | "desc" | null} rankDirection - Lowest first, highest first, or unranked.
 * @property {string | null} label - Short report code, or null if none exists.
 * @property {string} extendedLabel - Full Italian display name.
 */

/**
 * Catalog of every column the analysis exports and the report renders,
 * keyed by the exact column ID.
 *
 * IDs are case-sensitive and must match the keys the Moreno and SNA modules
 * stack into. `extendedLabel` is the Italian
 * display name; `label` is the short report code, or `null` when the report
 * has none. `rankDirection` is how `rankColumns` orders the column:
 * `"desc"` means a higher raw score ranks first, `"asc"` the reverse, and
 * `null` leaves the column unranked. `proximityToCentralNodes` and
 * `burtConstraint` are the ascending metrics — a shorter hop count, and a lower
 * Burt constraint, rank first.
 *
 * @type {Readonly<Record<string, Readonly<MetricDefinition>>>}
 */
export const METRICS_BY_ID = Object.freeze({
  // ---------------------------------------------------------------------------
  // Moreno individual indices. Counts come from the adjacency matrices; bns
  // and mls are order-weighted and cannot be recovered from those 0/1 matrices.
  // ---------------------------------------------------------------------------
  gp: Object.freeze({
    id: "gp",
    source: "moreno",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Scelte espresse",
    label: "GP",
  }),
  gr: Object.freeze({
    id: "gr",
    source: "moreno",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Rifiuti espressi",
    label: "GR",
  }),
  rp: Object.freeze({
    id: "rp",
    source: "moreno",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Scelte ricevute",
    label: "RP",
  }),
  rr: Object.freeze({
    id: "rr",
    source: "moreno",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Rifiuti ricevuti",
    label: "RR",
  }),
  mp: Object.freeze({
    id: "mp",
    source: "moreno",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Scelte reciproche",
    label: "MP",
  }),
  mr: Object.freeze({
    id: "mr",
    source: "moreno",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Rifiuti reciproci",
    label: "MR",
  }),
  im: Object.freeze({
    id: "im",
    source: "moreno",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Impatto: RP + RR",
    label: "IM",
  }),
  bl: Object.freeze({
    id: "bl",
    source: "moreno",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Bilancio: RP - RR",
    label: "BL",
  }),
  ei: Object.freeze({
    id: "ei",
    source: "moreno",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Espressività: GP + GR",
    label: "EI",
  }),
  or: Object.freeze({
    id: "or",
    source: "moreno",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Orientamento: GP - GR",
    label: "OR",
  }),
  ai: Object.freeze({
    id: "ai",
    source: "moreno",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Indice di affiliazione: BL + OR",
    label: "AI",
  }),
  ii: Object.freeze({
    id: "ii",
    source: "moreno",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Indice di influenza: RP + MP",
    label: "II",
  }),
  ss: Object.freeze({
    id: "ss",
    source: "moreno",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Status sociometrico",
    label: null, // categorical code (0-8); the report names the status instead of printing a short code
  }),
  bns: Object.freeze({
    id: "bns",
    source: "moreno",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Bonus (scelte ricevute)",
    label: "BNS",
  }),
  mls: Object.freeze({
    id: "mls",
    source: "moreno",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Malus (rifiuti ricevuti)",
    label: "MLS",
  }),
  // ---------------------------------------------------------------------------
  // Moreno group indices. Type I normalizes by possible pairs, type II by
  // the edges actually expressed.
  // ---------------------------------------------------------------------------
  cohesion: Object.freeze({
    id: "cohesion",
    source: "moreno",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Indice di coesione",
    label: null,
  }),
  cohesionTypeII: Object.freeze({
    id: "cohesionTypeII",
    source: "moreno",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Indice di coesione di tipo II",
    label: null,
  }),
  conflict: Object.freeze({
    id: "conflict",
    source: "moreno",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Indice di conflitto",
    label: null,
  }),
  conflictTypeII: Object.freeze({
    id: "conflictTypeII",
    source: "moreno",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Indice di conflitto di tipo II",
    label: null,
  }),
  positiveReciprocity: Object.freeze({
    id: "positiveReciprocity",
    source: "moreno",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Indice di reciprocità positiva",
    label: null,
  }),
  negativeReciprocity: Object.freeze({
    id: "negativeReciprocity",
    source: "moreno",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Indice di reciprocità negativa",
    label: null,
  }),
  // ---------------------------------------------------------------------------
  // SNA individual centralities. A likes and a dislikes graph each produce
  // the same columns; the report labels below name the likes reading.
  // ---------------------------------------------------------------------------
  inDegreeCentrality: Object.freeze({
    id: "inDegreeCentrality",
    source: "sna",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Centralità di grado in entrata (rete delle scelte)",
    label: "DG",
  }),
  outDegreeCentrality: Object.freeze({
    id: "outDegreeCentrality",
    source: "sna",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Centralità di grado in uscita",
    label: null,
  }),
  degreeCentrality: Object.freeze({
    id: "degreeCentrality",
    source: "sna",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Centralità di grado totale",
    label: null,
  }),
  pageRank: Object.freeze({
    id: "pageRank",
    source: "sna",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Centralità di PageRank (rete delle scelte)",
    label: "PK",
  }),
  hitsAuthority: Object.freeze({
    id: "hitsAuthority",
    source: "sna",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "HITS autorità (rete delle scelte)",
    label: "HA",
  }),
  hitsHub: Object.freeze({
    id: "hitsHub",
    source: "sna",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "HITS hub (rete delle scelte)",
    label: "HU",
  }),
  betweennessCentrality: Object.freeze({
    id: "betweennessCentrality",
    source: "sna",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Centralità di intermediazione (rete delle scelte)",
    label: "BT",
  }),
  closenessCentrality: Object.freeze({
    id: "closenessCentrality",
    source: "sna",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Centralità di vicinanza in entrata (rete delle scelte)",
    label: "CL",
  }),
  closenessBroadcastCentrality: Object.freeze({
    id: "closenessBroadcastCentrality",
    source: "sna",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Centralità di vicinanza in uscita (rete delle scelte)",
    label: "BD",
  }),
  bridgingCentrality: Object.freeze({
    id: "bridgingCentrality",
    source: "sna",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Centralità di ponte",
    label: "BC",
  }),
  localClustering: Object.freeze({
    id: "localClustering",
    source: "sna",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Coefficiente di clustering locale (rete delle scelte)",
    label: "LC",
  }),
  burtConstraint: Object.freeze({
    id: "burtConstraint",
    source: "sna",
    type: "individual",
    rankDirection: "asc",
    extendedLabel: "Vincolo di Burt (rete delle scelte)",
    label: "CT",
  }),
  coreNumber: Object.freeze({
    id: "coreNumber",
    source: "sna",
    type: "individual",
    rankDirection: "desc",
    extendedLabel: "Numero di coreness (rete delle scelte)",
    label: "CN",
  }),
  proximityToCentralNodes: Object.freeze({
    id: "proximityToCentralNodes",
    source: "sna",
    type: "individual",
    rankDirection: "asc",
    extendedLabel: "Distanza minima da un nodo centrale lungo la direzione delle scelte",
    label: "PC",
  }),
  // ---------------------------------------------------------------------------
  // SNA group summaries: degree distribution, then whole-network indices.
  // ---------------------------------------------------------------------------
  numberOfNodes: Object.freeze({
    id: "numberOfNodes",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Membri",
    label: null,
  }),
  numberOfEdges: Object.freeze({
    id: "numberOfEdges",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Preferenze",
    label: null,
  }),
  numberOfMutualEdges: Object.freeze({
    id: "numberOfMutualEdges",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Preferenze reciproche",
    label: null,
  }),
  numberOfMutualPairs: Object.freeze({
    id: "numberOfMutualPairs",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Coppie reciproche",
    label: null,
  }),
  minOutDegree: Object.freeze({
    id: "minOutDegree",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Grado minimo in uscita",
    label: null,
  }),
  Q1OutDegree: Object.freeze({
    id: "Q1OutDegree",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Primo quartile del grado in uscita",
    label: null,
  }),
  medianOutDegree: Object.freeze({
    id: "medianOutDegree",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Grado mediano in uscita",
    label: null,
  }),
  Q3OutDegree: Object.freeze({
    id: "Q3OutDegree",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Terzo quartile del grado in uscita",
    label: null,
  }),
  maxOutDegree: Object.freeze({
    id: "maxOutDegree",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Grado massimo in uscita",
    label: null,
  }),
  IQROutDegree: Object.freeze({
    id: "IQROutDegree",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Intervallo interquartile del grado in uscita",
    label: null,
  }),
  minInDegree: Object.freeze({
    id: "minInDegree",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Grado minimo in entrata",
    label: null,
  }),
  Q1InDegree: Object.freeze({
    id: "Q1InDegree",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Primo quartile del grado in entrata",
    label: null,
  }),
  medianInDegree: Object.freeze({
    id: "medianInDegree",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Grado mediano in entrata",
    label: null,
  }),
  Q3InDegree: Object.freeze({
    id: "Q3InDegree",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Terzo quartile del grado in entrata",
    label: null,
  }),
  maxInDegree: Object.freeze({
    id: "maxInDegree",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Grado massimo in entrata",
    label: null,
  }),
  IQRInDegree: Object.freeze({
    id: "IQRInDegree",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Intervallo interquartile del grado in entrata",
    label: null,
  }),
  networkDensity: Object.freeze({
    id: "networkDensity",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Densità della rete",
    label: null,
  }),
  networkCentralization: Object.freeze({
    id: "networkCentralization",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Centralizzazione della rete",
    label: null,
  }),
  networkReciprocity: Object.freeze({
    id: "networkReciprocity",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Reciprocità della rete",
    label: null,
  }),
  networkTransitivity: Object.freeze({
    id: "networkTransitivity",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Transitività della rete",
    label: null,
  }),
  networkFragmentation: Object.freeze({
    id: "networkFragmentation",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Frammentazione della rete",
    label: null,
  }),
  globalEfficiency: Object.freeze({
    id: "globalEfficiency",
    source: "sna",
    type: "group",
    rankDirection: "desc",
    extendedLabel: "Efficienza globale della rete",
    label: null,
  }),
});

/**
 * Return a fresh array of immutable definitions. Without ids, return the whole
 * catalog; otherwise preserve the selection's order and duplicates. A null
 * label means the report has no short code; use extendedLabel for the name.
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
