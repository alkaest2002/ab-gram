<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { ref } from "vue";

import BaseFileIngestReader from "./BaseFileIngestReader.vue";
import BaseFileIngestResult from "./BaseFileIngestResult.vue";

import { DEFAULT_MAX_FILE_SIZE } from "@/composables/groups/useGroupTextReader";

// --- Constants ----------
const LOAD_FAILED = "Caricamento non riuscito.";

// --- Props --------------
const props = defineProps({
  /**
   * Turn the lines just read into an accepted count. Throw when the contents
   * are not usable; the error message is shown as the failure.
   */
  postProcessFunction: { type: Function, required: true },
  /** Maximum bytes read from the file (see `useGroupTextReader`). */
  maxFileSize: { type: Number, default: DEFAULT_MAX_FILE_SIZE },
  /** Maximum lines read from the file, or `null` for no limit. */
  maxLines: { type: Number, default: null },
  /** Maximum characters kept per line, or `null` for no limit. */
  maxLineLength: { type: Number, default: null },
});

// --- Model --------------
/** Accepted record count, or `null` while idle or after a failure. Bound with `v-model:count`. */
const count = defineModel("count", { type: Number, default: null });

// --- Emits --------------

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------

// --- State --------------
const filename = ref("");
const error = ref(null);

// --- Injections ---------

// --- Composables --------

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function clearResult() {
  error.value = null;
  count.value = null;
}

function onFileSelected({ filename: nextFilename }) {
  filename.value = nextFilename;
  clearResult();
}

async function onFileRead({ lines }) {
  clearResult();

  try {
    const accepted = await props.postProcessFunction(lines);
    if (typeof accepted !== "number" || !Number.isFinite(accepted)) {
      throw new Error(LOAD_FAILED);
    }
    count.value = accepted;
  } catch (caught) {
    error.value = caught instanceof Error && caught.message ? caught.message : LOAD_FAILED;
  }
}

function onFileReadError(message) {
  count.value = null;
  error.value = message || LOAD_FAILED;
}

// --- Expose -------------
</script>

<template>
  <BaseFileIngestReader
    :max-file-size="maxFileSize"
    :max-lines="maxLines"
    :max-line-length="maxLineLength"
    @file-selected="onFileSelected"
    @file-read="onFileRead"
    @file-read-error="onFileReadError"
  >
    <template #label>
      <slot name="label">{{ count !== null ? "Carica un altro file" : "Carica un file" }}</slot>
    </template>
    <slot />
  </BaseFileIngestReader>

  <BaseFileIngestResult :count="count" :error="error">
    <p class="text-sm font-medium text-ink">{{ filename }}</p>
    <p v-if="$slots.summary" class="text-sm text-muted">
      <slot name="summary" :count="count" />
    </p>
  </BaseFileIngestResult>
</template>
