// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * Notification and recoverable-error routes.
 *
 * The parent redirects bare `/notify` visits to the generic error page; child
 * routes select a specialized message while sharing the empty-page layout.
 *
 * @type {import("vue-router").RouteRecordRaw}
 */
const notifyRoute = {
  path: "/notify",
  name: "notify",
  redirect: "/notify/generic-error",
  meta: {
    title: "Notify",
    inMenu: false,
    typeOfMenu: null,
    layout: "EmptyLayout",
  },
  children: [
    {
      path: "generic-error",
      name: "genericError",
      component: () => import("@/components/views/notify/GenericError.vue"),
      meta: {
        title: "Errore generico",
        inMenu: false,
        typeOfMenu: null,
        layout: "EmptyLayout",
      },
    },
    {
      path: "group-validation-error",
      name: "groupValidationError",
      component: () => import("@/components/views/notify/GroupDataValidationError.vue"),
      meta: {
        title: "Errore di validazione",
        inMenu: false,
        typeOfMenu: null,
        layout: "EmptyLayout",
      },
    },
    {
      path: "report-no-data-error",
      name: "reportNoDataError",
      component: () => import("@/components/views/notify/ReportNoDataError.vue"),
      meta: {
        title: "Errore per dati mancanti",
        inMenu: false,
        typeOfMenu: null,
        layout: "EmptyLayout",
      },
    },
    {
      path: "report-incomplete-data-error",
      name: "reportIncompleteDataError",
      component: () => import("@/components/views/notify/ReportIncompleteDataError.vue"),
      meta: {
        title: "Errore per dati incompleti",
        inMenu: false,
        typeOfMenu: null,
        layout: "EmptyLayout",
      },
    },
    {
      path: "report-error",
      name: "reportError",
      component: () => import("@/components/views/notify/ReportError.vue"),
      meta: {
        title: "Errore nella generazione del report",
        inMenu: false,
        typeOfMenu: null,
        layout: "EmptyLayout",
      },
    },
    {
      path: "report-stopped",
      name: "reportStopped",
      component: () => import("@/components/views/notify/ReportStopped.vue"),
      meta: {
        title: "Informazione",
        inMenu: false,
        typeOfMenu: null,
        layout: "EmptyLayout",
      },
    },
    {
      path: "file-input-error",
      name: "fileInputError",
      component: () => import("@/components/views/notify/FileInputError.vue"),
      meta: {
        title: "Informazione",
        inMenu: false,
        typeOfMenu: null,
        layout: "EmptyLayout",
      },
    },
  ],
};

export default notifyRoute;
