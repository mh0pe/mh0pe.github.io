import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import htmlParser from "next/dist/compiled/node-html-parser/index.js";
import postcss from "postcss";
import { tsImport } from "tsx/esm/api";

const root = new URL("../", import.meta.url);
const load = file => tsImport(new URL(file, root).href, import.meta.url);
const read = file => readFile(new URL(file, root), "utf8");
const { blogArticles } = await load("app/data/blog.ts");
const { artFor } = await load("app/data/article-art.ts");
const { motionStories } = await load("app/data/article-motion.ts");
const routes = JSON.parse(await read("app/data/blog-routes.json"));
const one = (parent, selector) => {
  const elements = parent.querySelectorAll(selector);
  assert.equal(elements.length, 1, selector + " must occur exactly once");
  return elements[0];
};

function printedArt(parent, selector, slug, phase) {
  const layer = one(parent, selector);
  assert.equal(layer.parentNode, parent, "art must be a direct layer of the page, not a framed figure");
  assert.equal(layer.getAttribute("aria-hidden"), "true", "decoration must not repeat the reading order");
  const drawing = one(layer, "svg");
  assert.equal(drawing.parentNode, layer, "the drawing is a direct child on the edition paper");
  assert.equal(drawing.getAttribute("data-edition-plate"), slug);
  assert.equal(drawing.getAttribute("data-edition-phase"), phase);
  assert.ok(drawing.querySelector("path, rect, circle, line, polygon, polyline, ellipse"), "a complete printed shape is present before scripts run");
  assert.equal(layer.querySelector("a, button, video, canvas, iframe, foreignObject"), null, "art must not swallow an action or require a player");
}

test("the static edition covers the complete public essay catalog", () => {
  assert.equal(routes.length, 13);
  assert.deepEqual([...routes].sort(), blogArticles.map(article => article.slug).sort());
});

test("each cover has an article-specific drawing, not thirteen colorways of one image", async () => {
  const drawings = new Map();
  for (const slug of routes) {
    const dom = htmlParser.parse(await read("pages-dist/blog/" + slug + "/index.html"));
    const shape = one(dom, ".edition-cover__art svg");
    const coordinates = shape.querySelectorAll("path, rect, line, circle, ellipse, polygon, polyline, g[transform]").map(node =>
      [node.rawTagName, ...["d", "x", "y", "width", "height", "cx", "cy", "r", "rx", "ry", "x1", "x2", "y1", "y2", "points", "transform"].map(name => node.getAttribute(name))]);
    const signature = JSON.stringify(coordinates);
    assert.ok(!drawings.has(signature), slug + " repeats " + drawings.get(signature));
    drawings.set(signature, slug);
  }
});

test("edition motion enhances only decorative ink, leaving the printed state for still, print, reduced motion and no JavaScript", async () => {
  const css = postcss.parse(await read("pages-dist/edition-paper.css"));
  const takesMotion = [], cancelsMotion = [];
  css.walkDecls(/^(animation|animation-name|animation-timeline)$/, declaration => {
    const rule = declaration.parent;
    assert.match(rule.selector, /\.edition-ink-(?:near|far)\b/, "never animate an author's paragraph, link or heading");
    const media = [], support = [];
    for (let node = rule.parent; node; node = node.parent) {
      if (node.name === "media") media.push(node.params);
      if (node.name === "supports") support.push(node.params);
    }
    if (declaration.prop === "animation" && declaration.value === "none") {
      cancelsMotion.push({ selector: rule.selector, media: media.join(" ") });
      return;
    }
    assert.match(media.join(" "), /\bscreen\b/);
    assert.match(media.join(" "), /scripting:\s*enabled/, "script-disabled browsers must see the complete settled paper");
    assert.match(media.join(" "), /prefers-reduced-motion:\s*no-preference/);
    assert.match(media.join(" "), /forced-colors:\s*none/);
    assert.match(support.join(" "), /animation-timeline:\s*view\(/);
    takesMotion.push(declaration);
  });
  assert.ok(takesMotion.some(d => d.prop === "animation-timeline"), "the optional scroll enhancement must actually have a timeline");
  assert.ok(cancelsMotion.some(d => /\[data-story-global-control\]\[aria-pressed=["']true["']\]/.test(d.selector)), "the reader's Still view must override the paper motion");
  assert.ok(cancelsMotion.some(d => /\[data-story-global-control\]\[aria-pressed\]\[hidden\]/.test(d.selector)), "a disabled runtime still overrides the paper motion");
  for (const environment of [/prefers-reduced-motion:\s*reduce\b/, /forced-colors:\s*active/, /\bprint\b/]) {
    assert.ok(cancelsMotion.some(d => environment.test(d.media)), "settled ink under " + environment);
  }
  css.walkDecls(decl => {
    assert.notEqual(decl.prop, "scroll-snap-type", "illustrations must not take control of page navigation");
    if (decl.prop === "animation" || decl.prop === "animation-iteration-count") assert.doesNotMatch(decl.value, /\binfinite\b/);
  });
});

for (const article of blogArticles) {
  test(article.slug + " prints its cover, chapter seams, chapter stills and source colophon in reading order", async () => {
    const html = await read("pages-dist/blog/" + article.slug + "/index.html");
    const dom = htmlParser.parse(html);
    const sheet = one(dom, "main article.edition-sheet");
    assert.equal(sheet.getAttribute("data-edition-motif"), artFor(article.slug).family);
    assert.equal(sheet.getAttribute("data-motion-story"), article.slug);
    const link = one(dom, 'head link[rel="stylesheet"][href^="/edition-paper.css"]');
    assert.match(link.getAttribute("href"), /^\/edition-paper\.css\?v=[a-f0-9]{64}$/);
    const order = sheet.querySelectorAll(".edition-cover, .edition-section, .edition-colophon");
    const cover = one(sheet, ".edition-cover");
    const sections = sheet.querySelectorAll(".edition-section");
    const colophon = one(sheet, ".edition-colophon");
    assert.deepEqual(order.map(node => node === cover ? "cover" : node === colophon ? "sources" : node.id), ["cover", ...article.sections.map(section => section.id), "sources"]);
    assert.equal(one(cover, "h1").text, article.title);
    printedArt(cover, ".edition-cover__art", article.slug, "cover");
    assert.ok(cover.querySelectorAll("a[href]").some(a => article.sources.some(s => s.href === a.getAttribute("href"))), "one authentic public source must be reachable from the cover");
    assert.deepEqual(sections.map(node => node.id), article.sections.map(section => section.id));
    assert.deepEqual(sections.map(node => node.getAttribute("data-edition-chapter")), article.sections.map(section => section.id));
    for (const [i, section] of article.sections.entries()) {
      const node = sections[i], seam = one(node, ".edition-seam");
      printedArt(node, ".edition-seam", article.slug, "seam");
      assert.match(node.getAttribute("data-edition-index"), /^\d+$/);
      const heading = one(node, "h2");
      assert.equal(heading.text, section.title);
      assert.equal(node.getAttribute("aria-labelledby"), heading.id);
      assert.equal(node.querySelector(".edition-seam, h2"), seam, "chapter entrance precedes its heading");
      assert.deepEqual(node.querySelectorAll(".article-section__beat > p").map(p => p.text), section.paragraphs, "preserve the authored paragraphs in static HTML");
      one(sheet, '.article-contents a[href="#' + section.id + '"]');
    }
    const stages = sheet.querySelectorAll("figure[data-story-stage]");
    assert.deepEqual(stages.map(stage => stage.getAttribute("data-story-stage")), motionStories[article.slug].chapters.map(beat => beat.moment));
    for (const [index, stage] of stages.entries()) {
      const still = one(stage, ".article-story__still > svg");
      assert.equal(still.getAttribute("role"), "img");
      assert.ok(still.getAttribute("aria-labelledby"), "chapter still has a static text alternative");
      const urls = stage.querySelectorAll("figcaption [data-story-source-chapter] a[href]").map(a => a.getAttribute("href"));
      assert.deepEqual(urls, motionStories[article.slug].chapters[index].sourceIds.map(id => article.sources.find(s => s.id === id).href), "the chapter's own primary evidence stays reachable with JS off");
    }
    printedArt(colophon, ".edition-colophon__art", article.slug, "source");
    const sources = one(colophon, "section#sources");
    for (const source of article.sources) {
      const entry = one(sources, 'li[id="source-' + source.id + '"]');
      assert.ok(entry.querySelectorAll("a[href]").some(a => a.getAttribute("href") === source.href), source.id + " must keep its original public destination");
    }
    assert.equal(one(sheet, "[data-story-global-control]").hasAttribute("hidden"), true, "the progressive control starts hidden, not the illustrations");
    assert.doesNotMatch(html, /data-edition-player|<canvas\b|<video\b|<iframe\b|\/docs\/reviews\/|\b__VINEXT_RSC_/);
  });
}
