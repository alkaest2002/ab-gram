// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { expect, it } from "vite-plus/test";
import { formatValue } from "@/analysis/common/statsHelpers";

it.each([
  [0.2564, ".256"],
  [-0.25, "-.25"],
  [0, "0"],
  [0.0001, "0"],
  [0.9999, "1"],
  [10.25, "10.25"],
  [NaN, "—"],
])("formats %s as %s", (value, expected) => {
  expect(formatValue(value)).toBe(expected);
});
