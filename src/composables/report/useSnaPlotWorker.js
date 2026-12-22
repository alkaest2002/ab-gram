// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useSnaPlotWorker — lifecycle wrapper for the SNA plot web worker.
 *
 * Scope: running one plot regeneration at a time off the main thread. Owns the
 * worker's full lifecycle — creation per `regeneratePlot` call, message and
 * error handling, and termination — so the owning component stays declarative:
 * it passes a plain snapshot of members plus ForceAtlas2 settings and receives
 * the regenerated SVG (or an error message: Italian for the composable's own
 * failures, the thrown error's message when the worker fails) through the
 * `onSuccess`/`onError` callbacks. The payload is deep-cloned up front so Vue
 * proxies never cross the worker boundary and a failed clone cannot leave the
 * in-flight flag stuck. `isPlotRegenerating` drives the modal's busy state,
 * `stopRegeneratingPlot` cancels mid-flight without firing either callback,
 * and the worker is terminated automatically on unmount. Calls made while a
 * regeneration is running are ignored.
 *
 * Out of scope: the layout computation itself (owned by the worker script via
 * `@/utils/workers/workerHelpers`), injecting the returned SVG into the DOM, and
 * queueing multiple regenerations.
 */

import { onBeforeUnmount, ref } from "vue";

import { createSnaPlotWorker } from "@/utils/workers/workerHelpers";

/**
 * Reactive lifecycle manager for the SNA plot regeneration worker.
 *
 * Wraps the instantiation, message handling, and termination of the
 * `snaPlotWorker` web worker so the owning component stays declarative: it
 * calls `regeneratePlot()` with a snapshot of the members and ForceAtlas2 settings,
 * and receives the regenerated SVG (or an error) through the `onSuccess` /
 * `onError` callbacks. The worker is terminated automatically on unmount, and
 * `stopRegeneratingPlot()` can cancel a regeneration in flight (e.g. the modal's "Stop" action).
 *
 * @param {{ onSuccess?: (svg: string | undefined) => void, onError?: (message: string) => void }} [options={}]
 *   Callbacks invoked when the worker completes or fails. `onError` also fires
 *   on instantiation failure (e.g. a worker blocked by the browser).
 * @returns {{
 *   isPlotRegenerating: import("vue").Ref<boolean>,
 *   regeneratePlot: (payload: {
 *     members: Array,
 *     accentColor: string,
 *     typeOfSna: string,
 *     settings: { scalingRatio: number, gravity: number, strongGravityMode?: boolean },
 *   }) => void,
 *   stopRegeneratingPlot: () => void,
 * }}
 */
export function useSnaPlotWorker({ onSuccess, onError } = {}) {
  const isPlotRegenerating = ref(false);

  /** @type {Worker | null} The live worker, retained so it can be terminated mid-flight. */
  let worker = null;

  /** Terminate the worker (if any) and clear the in-flight flag. */
  function stopRegeneratingPlot() {
    if (worker) {
      worker.terminate();
      worker = null;
    }
    isPlotRegenerating.value = false;
  }

  /**
   * Regenerate a single SNA plot off the main thread.
   *
   * A call while a regeneration is already running is ignored. Stopping the
   * worker terminates it without calling `onSuccess` or `onError`.
   *
   * @param {object} payload
   * @param {Array<object>} payload.members - Members used to rebuild the graph.
   * @param {string} payload.accentColor - Plot accent color.
   * @param {string} payload.typeOfSna - "likes" | "dislikes".
   * @param {{scalingRatio: number, gravity: number, strongGravityMode?: boolean}} payload.settings -
   *   ForceAtlas2 settings.
   */
  function regeneratePlot({ members, accentColor, typeOfSna, settings }) {
    if (isPlotRegenerating.value) return;

    try {
      worker = createSnaPlotWorker();
    } catch (err) {
      console.error("Failed to create SNA plot worker:", err);
      onError?.("Impossibile avviare il worker.");
      return;
    }

    isPlotRegenerating.value = true;

    // A plain snapshot, so structured clone does not drag Vue proxies across
    // the worker boundary. Built before handlers are attached: a throw must not
    // leave the worker running with the in-flight flag stuck.
    let message;
    try {
      message = {
        members: JSON.parse(JSON.stringify(members)),
        accentColor,
        config: {
          typeOfPreference: typeOfSna,
          settings,
        },
      };
    } catch (err) {
      console.error("Failed to snapshot SNA plot payload:", err);
      stopRegeneratingPlot();
      onError?.("Impossibile preparare i dati del grafico.");
      return;
    }

    worker.onmessage = (event) => {
      const { data } = event;
      stopRegeneratingPlot();

      if (data?.error) {
        onError?.(data.error);
        return;
      }
      onSuccess?.(data?.svg);
    };

    worker.onerror = () => {
      stopRegeneratingPlot();
      onError?.("Impossibile rigenerare il grafico.");
    };

    try {
      worker.postMessage(message);
    } catch (err) {
      console.error("Failed to post SNA plot payload:", err);
      stopRegeneratingPlot();
      onError?.("Impossibile avviare la rigenerazione del grafico.");
    }
  }

  onBeforeUnmount(stopRegeneratingPlot);

  return { isPlotRegenerating, regeneratePlot, stopRegeneratingPlot };
}
