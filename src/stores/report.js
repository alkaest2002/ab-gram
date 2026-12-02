// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { ref } from "vue";
import { defineStore } from "pinia";

/** @typedef {"idle" | "generating" | "generated" | "error"} ReportStatus */
/** @typedef {ReturnType<typeof import("@/analysis/analysisMain.js").getGroupAnalysis>} GroupAnalysis */
/** @typedef {{typeOfPreference: "likes" | "dislikes", accentColor: string, svg: string}} SnaPlot */
/** @typedef {{ strategy: string, thresholds: { low: number, high: number } }} ImpactThreshold */
/** @typedef {{ sociometricStatus?: { impactThresholds?: ImpactThreshold[] } }} Research */

/**
 * Analysis results and lifecycle state for the currently generated report.
 */
export const useReportStore = defineStore("report", () => {
  /** @type {import("vue").Ref<ReportStatus>} Current report generation status. */
  const status = ref("idle");

  /** @type {import("vue").Ref<object>} Classified directed preference edges. */
  const edgeTypes = ref({});

  /** @type {import("vue").Ref<object>} Group-level Moreno metrics. */
  const morenoGroupLevelMetrics = ref({});

  /** @type {import("vue").Ref<object>} Individual-level Moreno metrics. */
  const morenoIndividualLevelMetrics = ref({});

  /** @type {import("vue").Ref<Array<{memberId: string, svg: string}>>} Moreno ego plots. */
  const morenoEgoGraphs = ref([]);

  /** @type {import("vue").Ref<object>} Group-level SNA metrics for likes. */
  const snaLikesGroupLevelMetrics = ref({});

  /** @type {import("vue").Ref<object>} SNA structures for likes. */
  const snaLikesStructures = ref({});

  /** @type {import("vue").Ref<object>} Individual-level SNA metric for likes. */
  const snaLikesIndividualLevelMetrics = ref({});

  /** @type {import("vue").Ref<object>} Group-level SNA metrics for dislikes. Empty when that graph has no edges. */
  const snaDislikesGroupLevelMetrics = ref({});

  /** @type {import("vue").Ref<object>} SNA structures for dislikes. Empty when that graph has no edges. */
  const snaDislikesStructures = ref({});

  /** @type {import("vue").Ref<object>} Individual-level SNA metric for dislikes. Empty when that graph has no edges. */
  const snaDislikesIndividualLevelMetrics = ref({});

  /** @type {import("vue").Ref<SnaPlot[]>} SNA likes plots. */
  const snaLikesPlots = ref([]);

  /** @type {import("vue").Ref<SnaPlot[]>} SNA dislikes plots. Empty when that graph has no edges. */
  const snaDislikesPlots = ref([]);

  /** @type {import("vue").Ref<Array<{id: string, hasMutualEdge: boolean, inDegree: number, outDegree: number}>>} Per-node metadata for likes emphasis UI. */
  const snaLikesNodeInfo = ref([]);

  /** @type {import("vue").Ref<Array<{id: string, hasMutualEdge: boolean, inDegree: number, outDegree: number}>>} Per-node metadata for dislikes emphasis UI. */
  const snaDislikesNodeInfo = ref([]);

  /** @type {import("vue").Ref<Research>} Research/debugging metadata produced by the analysis. */
  const research = ref({});

  /**
   * Set the report generation lifecycle state.
   * @param {ReportStatus} value - Next status.
   * @returns {void}
   */
  function setStatus(value) {
    status.value = value;
  }

  /**
   * Replace all stored analysis sections with a newly generated result.
   *
   * Missing sections fall back to their initial empty representation.
   * @param {Partial<GroupAnalysis>} value - Result produced by `getGroupAnalysis`.
   * @returns {void}
   */
  function setAnalysis(value) {
    edgeTypes.value = value.edgeTypes ?? {};
    morenoGroupLevelMetrics.value = value.morenoGroupLevelMetrics ?? {};
    morenoIndividualLevelMetrics.value = value.morenoIndividualLevelMetrics ?? {};
    morenoEgoGraphs.value = value.morenoEgoGraphs ?? [];
    snaLikesGroupLevelMetrics.value = value.snaLikesGroupLevelMetrics ?? {};
    snaLikesStructures.value = value.snaLikesStructures ?? {};
    snaLikesIndividualLevelMetrics.value = value.snaLikesIndividualLevelMetrics ?? {};
    snaDislikesGroupLevelMetrics.value = value.snaDislikesGroupLevelMetrics ?? {};
    snaDislikesStructures.value = value.snaDislikesStructures ?? {};
    snaDislikesIndividualLevelMetrics.value = value.snaDislikesIndividualLevelMetrics ?? {};
    snaLikesPlots.value = value.snaLikesPlots ?? [];
    snaDislikesPlots.value = value.snaDislikesPlots ?? [];
    snaLikesNodeInfo.value = value.snaLikesNodeInfo ?? [];
    snaDislikesNodeInfo.value = value.snaDislikesNodeInfo ?? [];
    research.value = value.research ?? {};
  }

  /**
   * Replace the stored plots for one preference type with this single plot.
   *
   * Unknown preference types are ignored.
   * @param {SnaPlot} plot - Regenerated plot and its rendering metadata.
   * @returns {void}
   */
  function setSnaPlot(plot) {
    if (plot.typeOfPreference === "likes") {
      snaLikesPlots.value = [plot];
    } else if (plot.typeOfPreference === "dislikes") {
      snaDislikesPlots.value = [plot];
    }
  }

  /**
   * Return a detached JSON snapshot of the report.
   * @returns {Record<string, unknown>}
   */
  function exportStore() {
    return JSON.parse(
      JSON.stringify({
        status: status.value,
        edgeTypes: edgeTypes.value,
        morenoGroupLevelMetrics: morenoGroupLevelMetrics.value,
        morenoIndividualLevelMetrics: morenoIndividualLevelMetrics.value,
        morenoEgoGraphs: morenoEgoGraphs.value,
        snaLikesGroupLevelMetrics: snaLikesGroupLevelMetrics.value,
        snaLikesIndividualLevelMetrics: snaLikesIndividualLevelMetrics.value,
        snaLikesStructures: snaLikesStructures.value,
        snaLikesPlots: snaLikesPlots.value,
        snaDislikesGroupLevelMetrics: snaDislikesGroupLevelMetrics.value,
        snaDislikesIndividualLevelMetrics: snaDislikesIndividualLevelMetrics.value,
        snaDislikesStructures: snaDislikesStructures.value,
        snaDislikesPlots: snaDislikesPlots.value,
        snaLikesNodeInfo: snaLikesNodeInfo.value,
        snaDislikesNodeInfo: snaDislikesNodeInfo.value,
        research: research.value,
      }),
    );
  }

  /**
   * Reset report status and all analysis sections to their initial state.
   * @returns {void}
   */
  function resetStore() {
    status.value = "idle";
    edgeTypes.value = {};
    morenoGroupLevelMetrics.value = {};
    morenoIndividualLevelMetrics.value = {};
    morenoEgoGraphs.value = [];
    snaLikesGroupLevelMetrics.value = {};
    snaLikesStructures.value = {};
    snaLikesIndividualLevelMetrics.value = {};
    snaDislikesGroupLevelMetrics.value = {};
    snaDislikesStructures.value = {};
    snaDislikesIndividualLevelMetrics.value = {};
    snaLikesPlots.value = [];
    snaDislikesPlots.value = [];
    snaLikesNodeInfo.value = [];
    snaDislikesNodeInfo.value = [];
    research.value = {};
  }

  return {
    status,
    edgeTypes,
    morenoGroupLevelMetrics,
    morenoIndividualLevelMetrics,
    morenoEgoGraphs,
    snaLikesGroupLevelMetrics,
    snaLikesIndividualLevelMetrics,
    snaLikesStructures,
    snaLikesPlots,
    snaDislikesGroupLevelMetrics,
    snaDislikesIndividualLevelMetrics,
    snaDislikesStructures,
    snaDislikesPlots,
    snaLikesNodeInfo,
    snaDislikesNodeInfo,
    research,
    setStatus,
    setAnalysis,
    setSnaPlot,
    exportStore,
    resetStore,
  };
});
