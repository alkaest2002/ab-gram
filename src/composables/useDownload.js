// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useDownload — browser file-download plumbing.
 *
 * Scope: turning in-memory content into a user-facing download. Exposes
 * `download` (string content) and `downloadJson` (pretty-printed JSON) that
 * build a Blob, click a temporary `<a download>`, and revoke the object URL.
 * Also owns the filename conventions — an optional filename-safe ISO timestamp
 * suffix and a MIME-type-to-extension mapping (including the local
 * `text/encoded` token for base64 group archives, which download as `.txt`) —
 * and the UTF-8-safe `encodeBase64` helper used for encoded exports.
 *
 * Out of scope: deciding *what* to export (see `useExport` for store
 * snapshots), file pickers / save dialogs beyond the browser default, and any
 * reactive state — the composable is stateless and safe to call anywhere.
 */

/**
 * Base64-encode a string as UTF-8.
 *
 * `btoa` only accepts Latin-1, so the string is encoded to bytes first and
 * those bytes are passed through. Chunked so a long string cannot exceed
 * `String.fromCharCode`'s argument limit.
 *
 * @param {string} value
 * @returns {string}
 */
export function encodeBase64(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

/**
 * Generate an ISO timestamp for filenames.
 * @returns {string} A filename-safe ISO timestamp (colons/dots replaced, milliseconds removed).
 */
export const getTimeStamp = () => {
  return new Date()
    .toISOString() // ISO timestamp string
    .replace(/[:.]/g, "-") // Colons and the decimal point are illegal or noisy in filenames
    .slice(0, -5); // Drop the milliseconds and the trailing "Z" (`.sssZ`)
};

/**
 * Map a MIME type to the file extension used for downloads.
 * @param {string} mimeType - The content type of the file.
 * @returns {string} The file extension (including the dot), or an empty string when unknown.
 *   `text/plain` and `text/encoded` share `.txt`; `text/encoded` is a local token, not an IANA type, so encoded group archives
 *   still download as `.txt`. An unknown type leaves the caller's filename as given.
 */
export const computeFileExtension = (mimeType) => {
  switch (mimeType) {
    case "application/json":
      return ".json";
    case "text/plain":
      return ".txt";
    case "text/encoded":
      return ".txt";
    default:
      return "";
  }
};

/**
 * Browser download helpers.
 *
 * Wraps the "create a Blob, point an <a download> at it, click it" dance so
 * any view can offer a file download without duplicating the plumbing.
 *
 * @returns {{
 *   download: (content: string, filename: string, mimeType?: string, addTimeStamp?: boolean, encode?: boolean) => void,
 *   downloadJson: (data: unknown, filename: string, mimeType?: string, addTimeStamp?: boolean, encode?: boolean) => void,
 * }}
 */
export function useDownload() {
  /**
   * Download a string as a file with the given MIME type.
   * @param {string} content - The file contents.
   * @param {string} filename - The suggested file name.
   * @param {string} [mimeType="text/plain"] - The content type of the file.
   * @param {boolean} [addTimeStamp=true] - Whether to append a timestamp to the filename.
   * @param {boolean} [encode=false] - Whether to base64-encode the content before download.
   */
  function download(
    content,
    filename,
    mimeType = "text/plain",
    addTimeStamp = true,
    encode = false,
  ) {
    // Build the filename with extension
    let filenameWithExtension = addTimeStamp ? `${filename}-${getTimeStamp()}` : filename;
    filenameWithExtension += computeFileExtension(mimeType);

    const contentToDownload = encode ? encodeBase64(content) : content;
    const blob = new Blob([contentToDownload], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filenameWithExtension;
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Revoke after the click has been dispatched, so the download can start first.
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  /**
   * Download a value as pretty-printed JSON.
   * @param {unknown} data - The value to serialize.
   * @param {string} filename - The suggested file name.
   * @param {string} [mimeType="application/json"] - The content type of the file.
   * @param {boolean} [addTimeStamp=true] - Whether to append a timestamp to the filename.
   * @param {boolean} [encode=false] - Whether to base64-encode the content before download.
   */
  function downloadJson(
    data,
    filename,
    mimeType = "application/json",
    addTimeStamp = true,
    encode = false,
  ) {
    download(JSON.stringify(data, null, 2), filename, mimeType, addTimeStamp, encode);
  }

  return { download, downloadJson };
}
