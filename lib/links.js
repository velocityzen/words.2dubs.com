// Links between pieces.
//
//   [[hello]]              → link to the piece whose file is hello.md, using its title
//   [[Hello]]              → same, matched by title (case and spaces don't matter)
//   [[hello|some words]]   → link with your own text
//
// Each piece also gets a "linked from" list: every piece that points at it,
// through a [[wiki link]] or a plain Markdown link like [text](/hello/).

import fs from "node:fs";

const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, "-");
const escapeHtml = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export default function linksPlugin(eleventyConfig, { tag = "writing" } = {}) {
  const index = new Map(); // normalized slug or title → piece
  const backlinks = new Map(); // slug → [piece]

  function resolve(target) {
    return index.get(norm(target));
  }

  eleventyConfig.addCollection("linkIndex", (api) => {
    index.clear();
    backlinks.clear();
    const items = api.getFilteredByTag(tag);

    for (const item of items) {
      const piece = { slug: item.fileSlug, title: item.data.title || item.fileSlug, url: item.url, date: item.date };
      index.set(norm(piece.slug), piece);
      if (item.data.title) index.set(norm(item.data.title), piece);
    }

    for (const item of items) {
      const raw = fs.readFileSync(item.inputPath, "utf8").replace(/^---[\s\S]*?\n---/, "");
      const targets = new Set();
      for (const [, target] of raw.matchAll(/\[\[([^\]|\n]+)(?:\|[^\]\n]*)?\]\]/g)) {
        const hit = resolve(target);
        if (hit) targets.add(hit.slug);
      }
      for (const [, path] of raw.matchAll(/\]\(\/([^)/#\s]+)\/?(?:#[^)]*)?\)/g)) {
        const hit = index.get(norm(path));
        if (hit) targets.add(hit.slug);
      }
      targets.delete(item.fileSlug);
      const source = index.get(norm(item.fileSlug));
      for (const slug of targets) {
        if (!backlinks.has(slug)) backlinks.set(slug, []);
        backlinks.get(slug).push(source);
      }
    }
    return items;
  });

  eleventyConfig.addFilter("backlinks", (slug) =>
    (backlinks.get(slug) || []).slice().sort((a, b) => a.title.localeCompare(b.title))
  );

  eleventyConfig.amendLibrary("md", (md) => {
    md.inline.ruler.before("link", "wikilink", (state, silent) => {
      const { src, pos } = state;
      if (src.charCodeAt(pos) !== 0x5b || src.charCodeAt(pos + 1) !== 0x5b) return false;
      const end = src.indexOf("]]", pos + 2);
      if (end < 0) return false;
      const inner = src.slice(pos + 2, end);
      if (!inner.trim() || /[\[\n]/.test(inner)) return false;

      if (!silent) {
        const [target, label] = inner.split("|");
        const hit = resolve(target);
        if (hit) {
          const open = state.push("link_open", "a", 1);
          open.attrs = [["href", hit.url], ["class", "wikilink"]];
          state.push("text", "", 0).content = (label || hit.title).trim();
          state.push("link_close", "a", -1);
        } else {
          console.warn(`[links] No piece called "${target.trim()}"`);
          state.push("html_inline", "", 0).content =
            `<span class="wikilink missing" title="Not written yet">${escapeHtml((label || target).trim())}</span>`;
        }
      }
      state.pos = end + 2;
      return true;
    });
  });
}
