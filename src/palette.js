// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * The only colors in the app. `main.css` re-exports them as Tailwind theme
 * tokens (`--color-*`); plots and workers import the hex values directly
 * because generated SVG cannot see those custom properties.
 */
export const palette = {
  canvas: "#ffffff",
  ink: "#333333",
  muted: "#5b5a63",
  line: "#dddddd",
  accent: "#2563eb",
  reject: "#dc2626",
  warn: "#a46700",
};
