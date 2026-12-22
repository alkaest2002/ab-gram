// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useNavItems — menu items derived from the router configuration.
 *
 * Scope: filtering the app's route table into navigation lists. Routes opt in
 * with `meta.inMenu` and declare where they appear via `meta.typeOfMenu`; the
 * composable returns the routes matching the requested placement (e.g. header
 * or footer), keeping both menus driven by the same single source of truth.
 * The route table is static, so the base list is computed once at module load
 * and the result is a plain (non-reactive) array.
 *
 * Out of scope: rendering the menu, active-link highlighting, the home route
 * (reached via the logo, so it is excluded by convention), and any runtime
 * mutation of the route table.
 */

import { routes } from "@/router";

/**
 * Menu items: the routes with `meta.inMenu`. Home sets it to `false`, because
 * it is reached via the logo. Single source of truth shared by header and footer.
 *
 * The list is static, so it's computed once at module import.
 */
const menuRoutes = routes.filter((item) => item.meta?.inMenu);

/**
 * Return menu routes matching a menu placement.
 *
 * @param {"header" | "footer"} typeOfMenu
 * @returns {{ navItems: typeof menuRoutes }}
 */
export function useNavItems(typeOfMenu) {
  const navItems = menuRoutes.filter((item) => item.meta.typeOfMenu.includes(typeOfMenu));

  return { navItems };
}
