// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * Slugify a heading's text into a URL-friendly id.
 *
 * Lowercases, trims, then drops every character that is not an ASCII word
 * character, whitespace, or a dash. The character class is not Unicode-aware,
 * so accented letters are removed rather than transliterated. Runs of
 * whitespace become a single dash, and repeated dashes are collapsed.
 *
 * @param {string} text - The heading text.
 * @returns {string} The slug used as the heading's `id`.
 */
function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Determine whether an href targets a web, email, or telephone resource.
 *
 * Protocol-relative URLs (`//host`) count as external. Hash and relative
 * links do not.
 *
 * @param {string} href - The link target.
 * @returns {boolean} `true` when the href should open outside the app.
 */
function isExternal(href) {
  return /^(?:https?:)?\/\//i.test(href) || /^(?:mailto:|tel:)/i.test(href);
}

/**
 * Determine whether an href is an absolute route within the application.
 *
 * A leading slash marks an app route. A protocol-relative URL (`//host`) is
 * excluded so it is not treated as internal.
 *
 * @param {string} href - The link target.
 * @returns {boolean} `true` when the href should become a `RouterLink`.
 */
function isInternal(href) {
  return href.startsWith("/") && !href.startsWith("//");
}

/**
 * Find the opening token paired with a closing link token.
 *
 * Walks backward through the token stream, skipping nested links, until the
 * matching `link_open` is found.
 *
 * @param {any[]} tokens - Token stream being rendered.
 * @param {number} idx - Index of the closing link token.
 * @returns {object | null} The paired opening token, or `null` when none is present.
 */
function findMatchingOpenLink(tokens, idx) {
  let depth = 0;
  for (let i = idx - 1; i >= 0; i -= 1) {
    const token = tokens[i];
    if (token.type === "link_close") depth += 1;
    else if (token.type === "link_open") {
      if (depth === 0) return token;
      depth -= 1;
    }
  }
  return null;
}

/**
 * markdown-it core rule that adds an `id` to every heading, so `#hash`
 * links resolve. The first heading with a slug keeps that slug; each later
 * duplicate is suffixed with its occurrence number (`slug`, then `slug-2`,
 * `slug-3`, ...), not a zero-based index. A heading whose text slugs to an
 * empty string gets `id=""` on its first use and `"-2"`, `"-3"`, ...
 * afterwards.
 *
 * @param {any} md - The markdown-it instance.
 * @returns {void}
 */
export function headingAnchor(md) {
  md.core.ruler.push("heading_anchor", (state) => {
    const counts = {};

    for (let i = 0; i < state.tokens.length; i++) {
      const token = state.tokens[i];
      if (token.type !== "heading_open") continue;

      const inline = state.tokens[i + 1];
      const text =
        inline && inline.type === "inline" && inline.children
          ? inline.children.map((child) => child.content || "").join("")
          : "";

      const base = slugify(text);
      counts[base] = (counts[base] || 0) + 1;
      token.attrSet("id", counts[base] > 1 ? `${base}-${counts[base]}` : base);
    }
  });
}

/**
 * Register markdown-it renderer rules that route root-relative doc links
 * through Vue Router.
 *
 * markdown-it emits a plain `<a href>` by default. A path that starts with `/`
 * but not `//` becomes `<RouterLink to="...">`, keeping only an optional
 * `title`. Vue resolves that tag at runtime from the `RouterLink` registered by
 * `app.use(router)`; it is not checked against the route table. `http(s)`,
 * protocol-relative, `mailto:` and `tel:` links get `target="_blank"` and
 * `rel="noopener noreferrer"`. `#hash` and relative links stay native anchors.
 *
 * @param {any} md - The markdown-it instance.
 * @returns {void}
 */
export function routerLinks(md) {
  md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const token = tokens[idx];
    const href = token.attrGet("href") ?? "";

    if (isInternal(href)) {
      token._routerLink = true;
      const attrs = [`to="${md.utils.escapeHtml(href)}"`];
      const title = token.attrGet("title");
      if (title) attrs.push(`title="${md.utils.escapeHtml(title)}"`);
      return `<RouterLink ${attrs.join(" ")}>`;
    }

    if (isExternal(href)) {
      token.attrSet("target", "_blank");
      token.attrSet("rel", "noopener noreferrer");
    }

    return self.renderToken(tokens, idx, options, env);
  };

  md.renderer.rules.link_close = (tokens, idx, options, env, self) => {
    const open = findMatchingOpenLink(tokens, idx);
    if (open?._routerLink) return "</RouterLink>";
    return self.renderToken(tokens, idx, options, env);
  };
}
