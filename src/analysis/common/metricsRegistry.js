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
 * @callback MetricFactory
 * @param {string} id
 * @param {MetricDefinition["rankDirection"]} rankDirection
 * @param {string} extendedLabel
 * @param {string | null} [label=null]
 * @returns {Readonly<MetricDefinition>}
 */

/**
 * Create a factory whose metric definitions share a source and unit of analysis.
 * @param {MetricDefinition["source"]} source
 * @param {MetricDefinition["type"]} type
 * @returns {MetricFactory}
 */
const createMetricFactory =
  (source, type) =>
  (id, rankDirection, extendedLabel, label = null) =>
    Object.freeze({
      id,
      source,
      type,
      rankDirection,
      label,
      extendedLabel,
    });

const moreno = createMetricFactory("moreno", "individual");
const sna = createMetricFactory("sna", "individual");
const morenoGroup = createMetricFactory("moreno", "group");
const snaGroup = createMetricFactory("sna", "group");

/**
 * Shared analysis and report definitions keyed by exact column ID.
 * @type {Readonly<Record<string, Readonly<MetricDefinition>>>}
 */
export const METRICS_BY_ID = Object.freeze(
  Object.fromEntries(
    [
      moreno("gp", "desc", "Scelte espresse", "GP"),
      moreno("gr", "desc", "Rifiuti espressi", "GR"),
      moreno("rp", "desc", "Scelte ricevute", "RP"),
      moreno("rr", "desc", "Rifiuti ricevuti", "RR"),
      moreno("mp", "desc", "Scelte reciproche", "MP"),
      moreno("mr", "desc", "Rifiuti reciproci", "MR"),
      moreno("im", "desc", "Impatto: RP + RR", "IM"),
      moreno("bl", "desc", "Bilancio: RP - RR", "BL"),
      moreno("ei", "desc", "Espressività: GP + GR", "EI"),
      moreno("or", "desc", "Orientamento: GP - GR", "OR"),
      moreno("ai", "desc", "Indice di affiliazione: BL + OR", "AI"),
      moreno("ii", "desc", "Indice di influenza: RP + MP", "II"),
      moreno("ss", "desc", "Status sociometrico"),
      moreno("bns", "desc", "Bonus (scelte ricevute)", "BNS"),
      moreno("mls", "desc", "Malus (rifiuti ricevuti)", "MLS"),
      morenoGroup("cohesion", "desc", "Indice di coesione"),
      morenoGroup("cohesionTypeII", "desc", "Indice di coesione di tipo II"),
      morenoGroup("conflict", "desc", "Indice di conflitto"),
      morenoGroup("conflictTypeII", "desc", "Indice di conflitto di tipo II"),
      morenoGroup("positiveReciprocity", "desc", "Indice di reciprocità positiva"),
      morenoGroup("negativeReciprocity", "desc", "Indice di reciprocità negativa"),
      sna("inDegreeCentrality", "desc", "Centralità di grado in entrata (rete delle scelte)", "DG"),
      sna("outDegreeCentrality", "desc", "Centralità di grado in uscita"),
      sna("degreeCentrality", "desc", "Centralità di grado totale"),
      sna("PageRank", "desc", "Centralità di PageRank (rete delle scelte)", "PK"),
      sna("hitsAuthority", "desc", "HITS autorità (rete delle scelte)", "HA"),
      sna("hitsHub", "desc", "HITS hub (rete delle scelte)", "HU"),
      sna(
        "betweennessCentrality",
        "desc",
        "Centralità di intermediazione (rete delle scelte)",
        "BT",
      ),
      sna(
        "closenessCentrality",
        "desc",
        "Centralità di vicinanza in entrata (rete delle scelte)",
        "CL",
      ),
      sna(
        "closenessBroadcastCentrality",
        "desc",
        "Centralità di vicinanza in uscita (rete delle scelte)",
        "BD",
      ),
      sna("bridgingCentrality", "desc", "Centralità di ponte", "BC"),
      sna("localClustering", "desc", "Coefficiente di clustering locale (rete delle scelte)", "LC"),
      sna("coreNumber", "desc", "Numero di coreness (rete delle scelte)", "CN"),
      sna(
        "proximityToCentralNodes",
        "asc",
        "Distanza minima da un nodo centrale lungo la direzione delle scelte",
        "PC",
      ),
      snaGroup("numberOfNodes", "desc", "Membri"),
      snaGroup("numberOfEdges", "desc", "Preferenze"),
      snaGroup("numberOfMutualEdges", "desc", "Preferenze reciproche"),
      snaGroup("numberOfMutualPairs", "desc", "Coppie reciproche"),
      snaGroup("minOutDegree", "desc", "Grado minimo in uscita"),
      snaGroup("Q1OutDegree", "desc", "Primo quartile del grado in uscita"),
      snaGroup("medianOutDegree", "desc", "Grado mediano in uscita"),
      snaGroup("Q3OutDegree", "desc", "Terzo quartile del grado in uscita"),
      snaGroup("maxOutDegree", "desc", "Grado massimo in uscita"),
      snaGroup("IQROutDegree", "desc", "Intervallo interquartile del grado in uscita"),
      snaGroup("minInDegree", "desc", "Grado minimo in entrata"),
      snaGroup("Q1InDegree", "desc", "Primo quartile del grado in entrata"),
      snaGroup("medianInDegree", "desc", "Grado mediano in entrata"),
      snaGroup("Q3InDegree", "desc", "Terzo quartile del grado in entrata"),
      snaGroup("maxInDegree", "desc", "Grado massimo in entrata"),
      snaGroup("IQRInDegree", "desc", "Intervallo interquartile del grado in entrata"),
      snaGroup("networkDensity", "desc", "Densità della rete"),
      snaGroup("networkCentralization", "desc", "Centralizzazione della rete"),
      snaGroup("networkReciprocity", "desc", "Reciprocità della rete"),
      snaGroup("networkTransitivity", "desc", "Transitività della rete"),
      snaGroup("networkFragmentation", "desc", "Frammentazione della rete"),
    ].map((metric) => [metric.id, metric]),
  ),
);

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
