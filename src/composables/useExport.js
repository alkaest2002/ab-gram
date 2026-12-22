// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useExport — selective, sanitized snapshots of the Pinia stores.
 *
 * Scope: producing plain, detached objects from the app, group and report
 * stores for export (e.g. diagnostics bundles or downloads). Each selection
 * names a store and optionally shapes its snapshot with a small jq-like path
 * subset (`.members[].name`, `.members[0].name`, `.. | .name`):
 * `includeProps` copies only the listed paths, `excludeProps` deletes paths
 * (splicing array elements in a shift-safe order), and `redactProps` replaces
 * values with `"<REDACTED>"` — applied in that order. The group snapshot keeps
 * member names so redaction can blank them explicitly.
 *
 * Out of scope: serialization and delivery (see `useDownload`), mutating the
 * live stores (snapshots come from each store's `exportStore` and are never
 * written back), and general-purpose jq — only the two documented path forms
 * are accepted; anything else throws.
 */

import { useAppStore } from "@/stores/app";
import { useGroupStore } from "@/stores/group";
import { useReportStore } from "@/stores/report";

/**
 * @typedef {object} StoreExportOptions
 * @property {"app" | "group" | "report"} store - Store to export.
 * @property {string[]} [includeProps] - Paths to include; empty includes all properties.
 * @property {string[]} [excludeProps] - Paths to remove after inclusion.
 * @property {string[]} [redactProps] - Paths to replace with "<REDACTED>" after exclusion.
 *
 * Paths are relative to the store snapshot. Supported expressions include
 * `.members[].name`, `.members[0].name`, and `.. | .name` (recursive).
 */

/**
 * Resolve the supported jq-like path subset to concrete property paths.
 *
 * Two forms are accepted, and nothing else:
 *
 * - `.members[].name`, `.members[0].name` — a leading dot, then property names
 *   and optional numeric or empty index brackets. `[]` fans out over every own
 *   key. A missing key is skipped, so the result can be empty.
 * - `.. | .name` — every own property of that name, at any depth. Parent matches
 *   are recorded before matches inside them.
 *
 * @param {object} snapshot
 * @param {string} expression
 * @returns {string[][]} Key segments from the snapshot root to each match.
 * @throws {Error} When the expression is not one of the two forms above.
 */
function matchPaths(snapshot, expression) {
  const recursive = expression.match(/^\.\.\s*\|\s*\.([A-Za-z_][A-Za-z0-9_]*)$/);
  if (recursive) {
    const matches = [];
    const visit = (value, path) => {
      if (value === null || typeof value !== "object") return;
      for (const [key, child] of Object.entries(value)) {
        const childPath = [...path, key];
        if (key === recursive[1]) matches.push(childPath);
        visit(child, childPath);
      }
    };
    visit(snapshot, []);
    return matches;
  }

  const tokens = expression.match(/\.[A-Za-z_][A-Za-z0-9_]*|\[(?:\d+)?\]/g);
  if (!tokens || tokens.join("") !== expression || !expression.startsWith(".")) {
    throw new Error(`Invalid export path: ${expression}`);
  }

  let matches = [{ value: snapshot, path: [] }];
  for (const token of tokens) {
    const next = [];
    for (const { value, path } of matches) {
      if (value === null || typeof value !== "object") continue;
      const keys =
        token === "[]" ? Object.keys(value) : [token.slice(1, token[0] === "." ? undefined : -1)];
      for (const key of keys) {
        if (Object.hasOwn(value, key)) next.push({ value: value[key], path: [...path, key] });
      }
    }
    matches = next;
  }
  return matches.map(({ path }) => path);
}

/**
 * Read a concrete path from a snapshot.
 *
 * Callers only pass paths `matchPaths` just confirmed, so a missing key is not
 * handled here.
 *
 * @param {object} snapshot
 * @param {string[]} path
 * @returns {any}
 */
function getPath(snapshot, path) {
  return path.reduce((value, key) => value[key], snapshot);
}

/**
 * Order exclusions so a splice cannot invalidate a path still to be removed.
 *
 * Paths are compared segment by segment. At the first differing segment,
 * numeric indexes of the same array sort from the end and other keys sort
 * alphabetically. When one path is a prefix of the other, the longer path comes
 * first, so a nested key is deleted before its parent.
 *
 * @param {string[]} left
 * @param {string[]} right
 * @returns {number}
 */
function compareExcludedPaths(left, right) {
  const shared = Math.min(left.length, right.length);
  for (let index = 0; index < shared; index++) {
    if (left[index] === right[index]) continue;
    const leftIndex = Number(left[index]);
    const rightIndex = Number(right[index]);
    if (Number.isInteger(leftIndex) && Number.isInteger(rightIndex)) return rightIndex - leftIndex;
    return left[index] < right[index] ? -1 : 1;
  }
  return right.length - left.length;
}

/**
 * Copy one selected path into `target`.
 *
 * Intermediate objects are created as needed. An intermediate array is sized to
 * the source and filled with `null`, so selected indices keep their original
 * positions and unselected siblings stay `null`. An intermediate that was already
 * built by an earlier include is reused.
 *
 * @param {object} target
 * @param {object} snapshot
 * @param {string[]} path
 * @returns {void}
 */
function includePath(target, snapshot, path) {
  let output = target;
  let source = snapshot;
  for (const [index, key] of path.entries()) {
    const last = index === path.length - 1;
    if (last) {
      output[key] = source[key];
    } else {
      if (!Object.hasOwn(output, key) || output[key] === null) {
        output[key] = Array.isArray(source[key]) ? Array(source[key].length).fill(null) : {};
      }
      output = output[key];
      source = source[key];
    }
  }
}

/**
 * Detached snapshots of the app, group and report stores, keyed by store name.
 *
 * App and report snapshots come from each store's `exportStore`. The group
 * snapshot calls `exportStore(false)`, so member names are kept and left for
 * `redactProps` to blank.
 *
 * @returns {{ exportStores: (selections: StoreExportOptions[]) => Record<string, object> }}
 */
export function useExport() {
  /**
   * Export selected paths, then remove excluded paths and redact what remains.
   *
   * An empty `includeProps` keeps the whole snapshot; otherwise only the listed
   * paths are copied. Missing paths are ignored. Array holes left by a partial
   * include stay `null`; excluding an array element `splice`s it out instead.
   * Every exclude path is resolved before any splice, so a later index is not
   * shifted by an earlier one. The same store name cannot appear twice in one call.
   *
   * @param {StoreExportOptions[]} selections
   * @throws {Error} On a duplicate or unknown store, or on a path that is not one
   *   of the two supported forms.
   * @returns {Record<string, object>}
   */
  function exportStores(selections) {
    const result = {};
    for (const { store, includeProps = [], excludeProps = [], redactProps = [] } of selections) {
      if (Object.hasOwn(result, store)) throw new Error(`Duplicate store export: ${store}`);

      let snapshot;
      switch (store) {
        case "app":
          snapshot = useAppStore().exportStore();
          break;
        case "group":
          snapshot = useGroupStore().exportStore(false);
          break;
        case "report":
          snapshot = useReportStore().exportStore();
          break;
        default:
          throw new Error(`Unknown store export: ${String(store)}`);
      }

      const selected = includeProps.length ? {} : snapshot;
      for (const expression of includeProps) {
        for (const path of matchPaths(snapshot, expression)) includePath(selected, snapshot, path);
      }
      // Resolve every expression first. A later expression would otherwise see
      // indexes shifted by an earlier splice. Delete children before parents,
      // and higher array indexes before lower ones, so each path still names
      // the element it matched.
      const excludedPaths = excludeProps.flatMap((expression) => matchPaths(selected, expression));
      excludedPaths.sort(compareExcludedPaths);
      for (const path of excludedPaths) {
        const parent = getPath(selected, path.slice(0, -1));
        const key = path[path.length - 1];
        if (Array.isArray(parent)) parent.splice(Number(key), 1);
        else delete parent[key];
      }
      // Same child-before-parent order as exclusion. A parent replaced with
      // "<REDACTED>" can no longer be walked to redact a nested match.
      for (const expression of redactProps) {
        for (const path of matchPaths(selected, expression).reverse()) {
          const parent = getPath(selected, path.slice(0, -1));
          parent[path[path.length - 1]] = "<REDACTED>";
        }
      }
      result[store] = selected;
    }
    return result;
  }

  return { exportStores };
}
