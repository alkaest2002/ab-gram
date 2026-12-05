// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file usePrevNext — previous/next docs-page links for the current route.
 *
 * Scope: locating the active route inside the flattened, ordered docs
 * navigation (`flatOrdered` from `@/docs/navigation`) and exposing its two
 * neighbors as computed refs. Neighbors cross section boundaries, so the last
 * page of one section links to the first page of the next. Either ref is
 * `null` at the ends of the list, and both are `null` when the current route
 * is not a docs page.
 *
 * Out of scope: defining or ordering the navigation tree itself (owned by
 * `@/docs/navigation`), rendering the pager links, and performing navigation.
 */

import { computed } from "vue";
import { useRoute } from "vue-router";

import { flatOrdered } from "@/docs/navigation";

/**
 * Previous/next page relative to the current route, crossing section boundaries.
 * Returns `null` for whichever neighbor doesn't exist (first/last page), or
 * for both neighbors when the current route is not part of the docs navigation.
 *
 * @returns {{
 *   prev: import("vue").ComputedRef<(typeof flatOrdered)[number] | null>,
 *   next: import("vue").ComputedRef<(typeof flatOrdered)[number] | null>,
 * }}
 */
export function usePrevNext() {
  const route = useRoute();

  const index = computed(() => flatOrdered.findIndex((item) => item.path === route.path));

  const prev = computed(() => (index.value > 0 ? flatOrdered[index.value - 1] : null));

  const next = computed(() =>
    index.value !== -1 && index.value < flatOrdered.length - 1
      ? flatOrdered[index.value + 1]
      : null,
  );

  return { prev, next };
}
