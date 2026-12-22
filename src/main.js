// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import "@/assets/styles/fonts/fonts.css";
import "@/assets/styles/main.css";

import { createApp } from "vue";
import { createPinia } from "pinia";

import App from "@/App.vue";
import router from "@/router";
import { preloadAllRoutesRecursive, preloadWorkers } from "@/utils/app/startup";

const app = createApp(App);

app.app = app.use(createPinia());
app.use(router);

// 1. Mount the app as fast as possible to unblock initial rendering
await router.isReady();
app.mount("#app");

// 2. Defer preloading until after the initial page has finished loading
window.addEventListener("load", () => {
  // Preload all routes and workers asynchronously
  const preloadDeferredResources = () => {
    preloadAllRoutesRecursive(router);
    preloadWorkers();
  };

  // Use requestIdleCallback if available, otherwise fall back to setTimeout
  if ("requestIdleCallback" in window) {
    requestIdleCallback(preloadDeferredResources, { timeout: 3000 });
  } else {
    setTimeout(preloadDeferredResources, 2000);
  }
});
