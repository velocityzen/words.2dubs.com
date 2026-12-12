import rssPlugin from "@11ty/eleventy-plugin-rss";
import metadata from "./src/_data/metadata.js";
import linksPlugin from "./lib/links.js";
import fs from "node:fs";

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/_headers");

  // A piece can be a folder: src/writing/<name>/index.html (or .md) plus its own
  // files. Those files are served next to it at /<name>/, so relative links work.
  for (const entry of fs.readdirSync("src/writing", { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    eleventyConfig.addPassthroughCopy({
      [`src/writing/${entry.name}/**/*.{css,js,mjs,png,jpg,jpeg,gif,webp,avif,svg,woff,woff2,mp3,mp4,webm,pdf}`]: entry.name,
    });
  }

  eleventyConfig.addPlugin(linksPlugin, { tag: "writing" });

  // Feed filters; the feed itself is src/feed.njk.
  eleventyConfig.addPlugin(rssPlugin);

  eleventyConfig.addFilter("readableDate", (date) =>
    new Date(date).toLocaleDateString("en-US", {
      year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
    })
  );
  // Turns a piece's `theme` (a name from _data/themes.js, or colours written inline)
  // into CSS that overrides the site colours on that page only.
  eleventyConfig.addFilter("themeCss", (theme, themes = {}) => {
    const t = typeof theme === "string" ? themes[theme] : theme;
    if (!t) {
      if (theme) console.warn(`[themes] Unknown theme "${theme}"`);
      return "";
    }
    const vars = (side) =>
      Object.entries(side || {})
        .filter(([k, v]) => ["ink", "paper", "muted", "hit"].includes(k) && /^[#\w(),.%\s-]+$/.test(v))
        .map(([k, v]) => `--${k}: ${v};`)
        .join(" ");
    const light = vars(t.light);
    const dark = vars(t.dark);
    let css = "";
    if (light) css += `:root { ${light} }\n`;
    if (dark) {
      css += `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ${dark} } }\n`;
      css += `:root[data-theme="dark"] { ${dark} }\n`;
    }
    return css;
  });

  // Used by the standalone layout to add bits to a complete HTML page.
  eleventyConfig.addFilter("injectBefore", (html, marker, extra) => {
    const i = html.indexOf(marker);
    return i < 0 ? html : html.slice(0, i) + extra + html.slice(i);
  });
  // With afterTag, inserts after the end of the tag that starts with marker (e.g. "<body").
  eleventyConfig.addFilter("injectAfter", (html, marker, extra, afterTag = false) => {
    let i = html.indexOf(marker);
    if (i < 0) return html;
    i = afterTag ? html.indexOf(">", i) + 1 : i + marker.length;
    return html.slice(0, i) + extra + html.slice(i);
  });

  eleventyConfig.addFilter("pad", (n) => String(n).padStart(3, "0"));
  eleventyConfig.addFilter("isoDate", (date) => new Date(date).toISOString().slice(0, 10));
}

export const config = {
  dir: { input: "src", output: "_site" },
  markdownTemplateEngine: "njk",
  htmlTemplateEngine: "njk",
};
