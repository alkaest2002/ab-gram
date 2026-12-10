<!--
  Copyright (c) 2026 Pierpaolo Calanna
  SPDX-License-Identifier: MIT
-->

<script setup>
// --- Imports ------------
import { ref, useId, useTemplateRef } from "vue";

import BaseClickButton from "./BaseClickButton.vue";

import { useGroupTextReader, DEFAULT_MAX_FILE_SIZE } from "@/composables/groups/useGroupTextReader";

// --- Constants ----------

// --- Props --------------
const props = defineProps({
  /** Maximum bytes read from the file (see `useGroupTextReader`). */
  maxFileSize: { type: Number, default: DEFAULT_MAX_FILE_SIZE },
  /** Maximum lines read from the file, or `null` for no limit. */
  maxLines: { type: Number, default: null },
  /** Maximum characters kept per line, or `null` for no limit. */
  maxLineLength: { type: Number, default: null },
});

// --- Model --------------

// --- Emits --------------
const emit = defineEmits(["file-selected", "file-read", "file-read-error"]);

// --- Slots --------------

// --- Routers ------------

// --- Stores -------------

// --- TemplateRefs -------
const fileInput = useTemplateRef("fileInput");

// --- State --------------
const fileName = ref(null);
const inputName = useId();

// --- Injections ---------

// --- Composables --------
// Streams the file instead of loading it all at once, so a huge file is never
// held fully in memory — the byte ceiling is the safety limit.
const { lines, readError, isReadingFile, readFile } = useGroupTextReader(null, {
  maxFileSize: props.maxFileSize,
  maxLines: props.maxLines,
  maxLineLength: props.maxLineLength,
});

// --- Computed -----------

// --- Watchers -----------

// --- Lifecycle ----------

// --- Methods ------------
function pick() {
  fileInput.value?.click();
}

async function onFileChange(event) {
  const file = event.target.files?.[0] ?? null;
  fileName.value = file?.name ?? "";

  if (!file) return;

  emit("file-selected", { filename: file.name });

  try {
    await readFile(file);

    if (readError.value) {
      emit("file-read-error", { message: readError.value.message });
      return;
    }

    emit("file-read", { lines: lines.value });
  } finally {
    // Reset the input so selecting the same file again fires `change` again.
    if (fileInput.value) fileInput.value.value = "";
  }
}

// --- Expose -------------
</script>

<template>
  <div class="space-y-3">
    <input
      :id="inputName"
      ref="fileInput"
      type="file"
      :name="inputName"
      accept=".txt,text/plain"
      class="sr-only"
      :aria-describedby="`${inputName}-hint`"
      @change="onFileChange"
    />

    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <label :for="inputName" class="eyebrow block leading-relaxed">
          <slot name="label">{{ fileName ? "Carica un altro file" : "Carica un file" }}</slot>
        </label>
        <p :id="`${inputName}-hint`" class="mt-1 text-sm text-muted">
          <slot> Il file deve contenere dati validi. </slot>
        </p>
      </div>

      <BaseClickButton button-variant="outline" :disabled="isReadingFile" @click="pick">
        {{ isReadingFile ? "Lettura…" : "Scegli file" }}
      </BaseClickButton>
    </div>
  </div>
</template>
