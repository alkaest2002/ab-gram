// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { beforeAll, describe, expect, it } from "vite-plus/test";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import Privacy from "@/components/views/privacy/Privacy.vue";
import PrivacySidebar from "@/components/views/privacy/partials/PrivacySidebar.vue";

describe("Privacy", () => {
  let html;
  let sidebar;

  beforeAll(async () => {
    [html, sidebar] = await Promise.all([
      renderToString(createSSRApp(Privacy)),
      renderToString(createSSRApp(PrivacySidebar)),
    ]);
  });

  it("groups every cookie subsection under the cookie section and links them in the index", () => {
    const cookieSection = html.match(/<h2\b[^>]*id="cookie"[^>]*>[\s\S]*?<\/section>/)?.[0];
    expect(cookieSection).toBeDefined();

    const cookieHeadings = Array.from(
      cookieSection.matchAll(/<h3\b[^>]*id="([^"]+)"/g),
      (match) => match[1],
    );
    expect(cookieHeadings).toEqual([
      "cookie-ab-gram",
      "cookie-cloudflare",
      "cookie-discord",
      "cookie-jsdelivr",
      "cookie-stripe",
      "cookie-youtube",
    ]);
    for (const id of cookieHeadings) {
      expect(sidebar).toContain(`href="#${id}"`);
    }

    for (const url of [
      "https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/",
      "https://discord.com/privacy",
      "https://www.jsdelivr.com/terms/privacy-policy",
      "https://stripe.com/it/privacy",
      "https://policies.google.com/privacy",
    ]) {
      expect(cookieSection).toContain(`href="${url}"`);
    }
  });

  it("links to the policies of all integrated external services", () => {
    for (const url of [
      "https://www.cloudflare.com/privacypolicy/",
      "https://discord.com/privacy",
      "https://stripe.com/it/privacy",
      "https://www.jsdelivr.com/terms/privacy-policy",
      "https://policies.google.com/privacy",
    ]) {
      expect(html).toContain(`href="${url}"`);
    }

    const externalLinks = Array.from(html.matchAll(/<a\b([^>]*href="https:\/\/[^>]*)>/g));
    for (const [, attributes] of externalLinks) {
      expect(attributes).toContain('target="_blank"');
      expect(attributes).toContain('rel="noopener noreferrer"');
    }
  });

  it("shows a machine-readable revision date and a privacy contact", () => {
    expect(html).toContain('<time datetime="2026-12-09">9 dicembre 2026</time>');
    expect(html).toContain('href="mailto:info@ab-gram.com"');
  });
});
