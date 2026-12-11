// Run with: npx tsx scripts/check-hero-motion.ts
// Check the server-rendered hero without requiring the database or a browser.
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Node does not load CSS modules; styling is checked separately in the browser.
const previousCssLoader = require.extensions[".css"];
require.extensions[".css"] = (module) => {
  module.exports = {};
};

try {
  // Import after registering the CSS loader; no production loader is modified.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { HeroShowcase } = require("../src/components/hero-showcase");
  const html = renderToStaticMarkup(createElement(HeroShowcase, {
    image: "/hero-building.webp",
    stats: [],
    browseHref: "#featured",
  }));

  const photos = [...html.matchAll(/<img\b[^>]*src="([^"]+)"[^>]*>/g)];
  assert.equal(photos.length, 2, "Keep both building layers for the depth effect");
  assert.equal(photos[0][1], photos[1][1], "Both layers must use the same photograph");
  assert.match(html, /<h1\b[^>]*style="opacity:1;transform:none"/, "Heading must be visible before hydration");
  assert.match(html, /<a\b[^>]*tabindex="0"[^>]*href="#featured"/, "Primary CTA must have stable keyboard focus during hydration");
  assert.match(html, /<a\b[^>]*tabindex="0"[^>]*href="\/properties"/, "Listing CTA must retain its destination and keyboard focus");
  console.log("Hero checks passed: paired images, visible SSR heading, and accessible CTA links.");
} finally {
  if (previousCssLoader) require.extensions[".css"] = previousCssLoader;
  else delete require.extensions[".css"];
}
