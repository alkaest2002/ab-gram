// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, it } from "vite-plus/test";

const root = fileURLToPath(new URL("../../", import.meta.url));
const copyright = "Copyright (c) 2026 Pierpaolo Calanna";
const license = "SPDX-License-Identifier: MIT";

it("starts every Vue and JavaScript file with the project license header", () => {
  const files = execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard", "-z", "--", "*.vue", "*.js"],
    { cwd: root, encoding: "utf8" },
  ).split("\0");

  const invalid = files.filter((file) => {
    if (!file || !existsSync(resolve(root, file))) return false;
    const lines = readFileSync(resolve(root, file), "utf8").split(/\r?\n/);
    const expected = file.endsWith(".vue")
      ? ["<!--", `  ${copyright}`, `  ${license}`, "-->"]
      : [`// ${copyright}`, `// ${license}`];
    return expected.some((line, index) => lines[index] !== line);
  });

  expect(invalid, "Files with missing or incorrect license headers").toEqual([]);
});
