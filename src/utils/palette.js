// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * Canonical app colors. `main.css` copies the same hex values into Tailwind
 * theme tokens (`--color-*`) and must stay in step with this object. Plots and
 * the report worker import the hex values directly because generated SVG cannot
 * see those custom properties.
 */
export const palette = {
  canvas: "#ffffff",
  ink: "#333333",
  muted: "#5b5a63",
  line: "#dddddd",
  accent: "#2563eb",
  reject: "#dc2626",
  warn: "#f59e0b",
};
