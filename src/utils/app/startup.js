// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @fileoverview Deferred startup preloads for route components and Web Workers.
 *
 * Called after the initial page load (idle callback or timeout) so the first
 * paint is not blocked by warming unused chunks. Failures are logged and do
 * not interrupt startup; those chunks load on demand instead.
 *
 * Usage:
 * ```js
 * import {
 *   preloadAllRoutesRecursive,
 *   preloadWorkers,
 * } from "@/utils/app/startup";
 *
 * preloadAllRoutesRecursive(router);
 * preloadWorkers();
 * ```
 */

import { preloadReportWorker, preloadSnaPlotWorker } from "@/utils/workers/workerHelpers";

/**
 * Safely triggers the dynamic import function for a route component.
 *
 * @param {(() => Promise<unknown>) | undefined} componentLoader - Route component loader.
 * @param {string} identifier - Path or view name used in diagnostics.
 */
function preloadComponent(componentLoader, identifier) {
  if (typeof componentLoader === "function") {
    componentLoader().catch((error) => {
      console.warn(`[Preloader] Failed to preload "${identifier}":`, error);
    });
  }
}

/**
 * Recursively extracts and preloads route components, including nested children.
 *
 * Priority paths are warmed first, then every remaining route record.
 *
 * @param {import("vue-router").Router} router - The app router.
 */
export function preloadAllRoutesRecursive(router) {
  const PRIORITY_PATHS = ["/group", "/docs", "/about"];
  const allRoutes = router.getRoutes();
  const routeMap = new Map();
  const preloadedPaths = new Set();

  // Helper to recursively collect route records (handling nested children)
  function flattenRoutes(routesList) {
    routesList.forEach((route) => {
      if (route.path) {
        routeMap.set(route.path, route);
      }
      // If the route record has nested children, traverse them recursively
      if (route.children && Array.isArray(route.children)) {
        flattenRoutes(route.children);
      }
    });
  }

  // Flatten both top-level records and their children
  flattenRoutes(allRoutes);

  // Step A: Preload priority routes first in exact order
  PRIORITY_PATHS.forEach((path) => {
    const route = routeMap.get(path);
    if (route) {
      // Check default component or named views components if any
      const loader = route.components?.default;
      preloadComponent(loader, path);
      preloadedPaths.add(path);
    }
  });

  // Step B: Preload all remaining routes and child routes
  routeMap.forEach((route, path) => {
    if (!preloadedPaths.has(path)) {
      const loader = route.components?.default;
      preloadComponent(loader, path);
    }
  });
}

/**
 * Warm the Web Worker chunks (report analysis + SNA plot regeneration) so the
 * first "generate report" action doesn't wait on a network fetch.
 */
export function preloadWorkers() {
  [preloadReportWorker, preloadSnaPlotWorker].forEach((preload) => {
    preload().catch((error) => {
      console.warn("Worker preload failed, will load on-demand:", error);
    });
  });
}
