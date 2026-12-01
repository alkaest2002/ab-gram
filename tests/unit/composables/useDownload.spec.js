// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { describe, expect, it } from "vite-plus/test";
import { encodeBase64 } from "@/composables/useDownload";

/** Mirror of the import decoder: base64 bytes, then strict UTF-8. */
function decodeBase64(value) {
  const binary = atob(value);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

describe("encodeBase64", () => {
  it("round-trips ASCII, Latin-1 accents, and characters above U+00FF", () => {
    for (const value of ["Ann", "Annà", "Ann😊", '{"name":"李"}']) {
      expect(decodeBase64(encodeBase64(value))).toBe(value);
    }
  });
});
