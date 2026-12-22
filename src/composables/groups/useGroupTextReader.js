// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file useGroupTextReader — bounded, streaming reader for member list files.
 *
 * Scope: reading a user-provided text file (the "load members" step) into a
 * reactive array of lines without ever holding the whole file in memory. The
 * file is streamed chunk by chunk with a lenient UTF-8 decoder; CRLF/CR/LF
 * line endings are handled across chunk boundaries (a trailing CR is held back
 * until its possible LF arrives). Enforced limits: total bytes read
 * (`maxFileSize`, required), optional line count (`maxLines`, stops reading)
 * and line length (`maxLineLength`, truncates character-safely without
 * stopping), plus optional MIME-type validation — all checked against hard
 * upper bounds so configuration mistakes fail fast. A new `readFile` call
 * cancels any read still in flight. Validation and read failures land in
 * `readError`; recoverable decoding problems accumulate in `decodingWarnings`.
 *
 * Out of scope: parsing or validating line *content* (names are interpreted by
 * the wizard; archive snapshots by `useGroupValidateData`), file selection UI,
 * and non-text formats.
 */

import { ref } from "vue";

/** Default ceiling on how many bytes are read from a file. */
export const DEFAULT_MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MiB

/** Practical upper bounds to catch config errors early. */
export const MAX_LINES_LIMIT = 10_000; // 10K lines
export const MAX_LINE_LENGTH_LIMIT = 1_000; // 1K chars per line
export const MAX_FILE_SIZE_LIMIT = 10 * 1024 * 1024; // 10 MiB

/** Allowed MIME types for text files. Add more as needed. */
export const ALLOWED_MIME_TYPES = ["text/plain"];

/**
 * Streaming text reader. Reads `textFileToRead` incrementally and retains only
 * the returned lines rather than loading the whole source file at once. Reading
 * stops after the chunk that reaches `maxFileSize`; because streams deliver
 * whole chunks, the consumed byte count can slightly exceed that threshold.
 * If `maxLines` is set (not `null`), at most that many lines are
 * returned; if `maxLineLength` is set (not `null`), each line is truncated to
 * that many characters (safely handling multi-byte UTF-8). Both limits are
 * optional: pass `null` to leave them uncapped.
 *
 * Only the byte and line-count limits stop reading early. The line-length
 * limit truncates retained text without stopping the stream. Inspect
 * `readError.value` after awaiting `readFile()` for validation or read errors.
 *
 * @param {File | Blob | null} textFileToRead
 * @param {object} [options={}] Configuration options
 * @param {number} [options.maxFileSize=DEFAULT_MAX_FILE_SIZE] Max bytes read from the file. Must be > 0 and <= MAX_FILE_SIZE_LIMIT.
 * @param {number | null} [options.maxLines=null] Max lines returned, or `null` for no limit. Must be a positive integer <= MAX_LINES_LIMIT.
 * @param {number | null} [options.maxLineLength=null] Max characters kept per line, or `null` for no limit. Must be a positive integer <= MAX_LINE_LENGTH_LIMIT.
 * @param {boolean} [options.validateMimeType=true] Check nonempty MIME types against `allowedMimeTypes`; files with no type are accepted.
 * @param {string[]} [options.allowedMimeTypes=ALLOWED_MIME_TYPES] Custom list of allowed MIME types.
 * @returns {{
 *   lines: import('vue').Ref<string[]>,
 *   readError: import('vue').Ref<Error | null>,
 *   isReadingFile: import('vue').Ref<boolean>,
 *   readFile: (file?: File | Blob) => Promise<void>,
 *   decodingWarnings: import('vue').Ref<string[]>
 * }}
 */
export function useGroupTextReader(textFileToRead, options = {}) {
  // Extract and validate options with defaults
  const {
    maxFileSize = DEFAULT_MAX_FILE_SIZE,
    maxLines = null,
    maxLineLength = null,
    validateMimeType = true,
    allowedMimeTypes = ALLOWED_MIME_TYPES,
  } = options;

  /** @type {import('vue').Ref<string[]>} */
  const lines = ref([]);
  /** @type {import('vue').Ref<Error | null>} */
  const readError = ref(null);
  const isReadingFile = ref(false);
  /** @type {import('vue').Ref<string[]>} */
  const decodingWarnings = ref([]);

  /** @type {ReadableStreamDefaultReader<Uint8Array> | null} In-flight reader cancelled by a new read. */
  let activeReader = null;

  /**
   * Truncate text to a maximum number of characters, safely handling multi-byte UTF-8.
   * Uses Array.from() to count actual characters, not bytes.
   *
   * @param {string} text
   * @param {number} length Max characters
   * @returns {string} Truncated text
   */
  function truncateLine(text, length) {
    if (length <= 0) return "";
    return Array.from(text).slice(0, length).join("");
  }

  /**
   * A limit is valid when it's a positive integer; `null` means "no limit".
   *
   * @param {number | null} value
   * @returns {boolean}
   */
  function isPositiveInteger(value) {
    return Number.isInteger(value) && value > 0;
  }

  /**
   * Validate that a limit doesn't exceed a practical upper bound.
   *
   * @param {number | null} value
   * @param {number} upperBound
   * @param {string} name Parameter name for error messages
   * @returns {Error | null} Error if invalid, null if valid
   */
  function validateUpperBound(value, upperBound, name) {
    if (value === null) return null;
    if (!isPositiveInteger(value)) {
      return new Error(
        `Invalid parameters: ${name} (${value}) must be a positive integer or null.`,
      );
    }
    if (value > upperBound) {
      return new Error(
        `Invalid parameters: ${name} (${value}) exceeds maximum of ${upperBound}. This likely indicates a configuration error.`,
      );
    }
    return null;
  }

  /**
   * Check if a file's MIME type is allowed.
   *
   * @param {File | Blob} file
   * @returns {Error | null} Error if not allowed, null if valid
   */
  function checkMimeType(file) {
    if (!validateMimeType || !file.type) {
      return null; // Skip validation if disabled or MIME type unavailable
    }
    if (!allowedMimeTypes.includes(file.type)) {
      return new Error(
        `File type not supported. Expected one of: ${allowedMimeTypes.join(", ")}. Got: "${file.type}"`,
      );
    }
    return null;
  }

  /**
   * Read a text file into the reactive line collection.
   *
   * @param {File | Blob | null} [file=textFileToRead]
   * @returns {Promise<void>}
   */
  async function readFile(file = textFileToRead) {
    // Cancel any in-flight read before starting a new one, so concurrent calls
    // don't interleave and corrupt the shared refs.
    if (activeReader) {
      try {
        await activeReader.cancel();
      } catch {
        // Silently ignore errors during cancellation
      }
      activeReader = null;
    }

    // Reset state
    readError.value = null;
    decodingWarnings.value = [];
    lines.value = [];
    isReadingFile.value = true;

    // Input validation
    if (!file) {
      readError.value = new Error("No file provided.");
      isReadingFile.value = false;
      return;
    }

    if (!isPositiveInteger(maxFileSize) || maxFileSize > MAX_FILE_SIZE_LIMIT) {
      readError.value = new Error(
        `Invalid parameters: maxFileSize (${maxFileSize}) must be a positive integer <= ${MAX_FILE_SIZE_LIMIT}.`,
      );
      isReadingFile.value = false;
      return;
    }

    // Validate with upper bounds
    let boundError = validateUpperBound(maxLines, MAX_LINES_LIMIT, "maxLines");
    if (boundError) {
      readError.value = boundError;
      isReadingFile.value = false;
      return;
    }

    boundError = validateUpperBound(maxLineLength, MAX_LINE_LENGTH_LIMIT, "maxLineLength");
    if (boundError) {
      readError.value = boundError;
      isReadingFile.value = false;
      return;
    }

    // MIME type validation
    const mimeError = checkMimeType(file);
    if (mimeError) {
      readError.value = mimeError;
      isReadingFile.value = false;
      return;
    }

    if (typeof file.stream !== "function") {
      readError.value = new Error("This file cannot be streamed.");
      isReadingFile.value = false;
      return;
    }

    // Trailing characters of the previous chunk that don't end with a newline.
    // Will be finalized once a newline is encountered or stream ends.
    let remainder = "";
    /** @type {ReadableStreamDefaultReader<Uint8Array> | null} */
    let reader = null;
    let bytesRead = 0;

    // Each limit is applied only when it's enabled (not `null`).
    const hasLineLimit = maxLines !== null;
    const hasLineLengthLimit = maxLineLength !== null;

    try {
      const decoder = new TextDecoder("utf-8", { fatal: false });
      reader = file.stream().getReader();
      activeReader = reader;

      // Read until the line limit is met or `maxFileSize` bytes have been read.
      while ((!hasLineLimit || lines.value.length < maxLines) && bytesRead < maxFileSize) {
        const { done, value } = await reader.read();
        if (done) break;

        bytesRead += value.byteLength;

        try {
          const chunk = decoder.decode(value, { stream: true });
          // A trailing CR may be the first half of a CRLF that the next chunk
          // completes. Hold it back so it is not consumed as its own line ending.
          let pending = remainder + chunk;
          const heldCarriageReturn = pending.endsWith("\r");
          if (heldCarriageReturn) pending = pending.slice(0, -1);
          const chunkLines = pending.split(/\r\n|\r|\n/);

          // The last element has no trailing newline: carry it to the next chunk.
          remainder = chunkLines.pop();
          if (heldCarriageReturn) remainder += "\r";

          for (const line of chunkLines) {
            // Use character-aware truncation to avoid breaking multi-byte sequences.
            lines.value.push(hasLineLengthLimit ? truncateLine(line, maxLineLength) : line);
            if (hasLineLimit && lines.value.length >= maxLines) break;
          }

          // Guard against unbounded growth of remainder with a very long single line.
          // Still character-aware to avoid corruption.
          if (hasLineLengthLimit && Array.from(remainder).length > maxLineLength) {
            remainder = truncateLine(remainder, maxLineLength);
          }
        } catch (decodeErr) {
          // Capture decoding errors but continue reading
          const warningMsg = `Decoding error at byte ${bytesRead}: ${decodeErr.message}`;
          decodingWarnings.value.push(warningMsg);
          console.warn(warningMsg);
        }
      }

      // Flush any buffered multi-byte characters from the decoder.
      try {
        const tail = decoder.decode();
        if (tail) {
          remainder = remainder + tail;
        }
      } catch (decodeErr) {
        const warningMsg = `Final decode error: ${decodeErr.message}`;
        decodingWarnings.value.push(warningMsg);
        console.warn(warningMsg);
      }

      // A CR held back for a following LF is a line ending now that the stream
      // has ended. Split it here; a remainder with no newline is one last line.
      if (remainder && (!hasLineLimit || lines.value.length < maxLines)) {
        const finalLines = remainder.split(/\r\n|\r|\n/);
        const tail = finalLines.pop();
        for (const line of finalLines) {
          lines.value.push(hasLineLengthLimit ? truncateLine(line, maxLineLength) : line);
          if (hasLineLimit && lines.value.length >= maxLines) break;
        }
        if (tail && (!hasLineLimit || lines.value.length < maxLines)) {
          lines.value.push(hasLineLengthLimit ? truncateLine(tail, maxLineLength) : tail);
        }
      }
    } catch (err) {
      // Catch any unexpected errors during the read process
      readError.value = err;
    } finally {
      // Release the underlying stream, whether we finished or stopped early.
      activeReader = null;
      if (reader) {
        try {
          await reader.cancel();
        } catch {
          // Silently ignore errors during cancellation
        }
      }
      isReadingFile.value = false;
    }
  }

  return { lines, readError, isReadingFile, readFile, decodingWarnings };
}
