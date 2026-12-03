import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import htmlParser from "next/dist/compiled/node-html-parser/index.js";
import postcss from "postcss";
import { tsImport } from "tsx/esm/api";

const root = new URL("../", import.meta.url);
const load = file => tsImport(new URL(file, root).href, import.meta.url);
const read = file => readFile(new URL(file, root), "utf8");
const geometry = "path, rect, line, circle, ellipse, polygon, polyline";
const { blogArticles } = await load("app/data/blog.ts");
const { artFor } = await load("app/data/article-art.ts");
const { explainerHeroes } = await load("app/data/explainer-heroes.ts");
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
  assert.deepEqual(Object.keys(explainerHeroes).sort(), [...routes].sort());
});

test("each opening explains its own subject with distinct geometry, not thirteen colorways or relabelings", async () => {
  const drawings = new Map();
  const captions = new Map();
  for (const slug of routes) {
    const dom = htmlParser.parse(await read("pages-dist/blog/" + slug + "/index.html"));
    const shape = one(dom, "figure.explainer-hero > svg.explainer-hero__diagram");
    const coordinates = shape.querySelectorAll(geometry + ", g[transform]").map(node =>
      [node.rawTagName, ...["d", "x", "y", "width", "height", "cx", "cy", "r", "rx", "ry", "x1", "x2", "y1", "y2", "points", "transform"].map(name => node.getAttribute(name))]);
    const signature = JSON.stringify(coordinates);
    assert.ok(!drawings.has(signature), slug + " repeats " + drawings.get(signature));
    drawings.set(signature, slug);
    const copy = one(dom, "figure.explainer-hero > figcaption").text.trim();
    assert.ok(copy && !captions.has(copy), slug + " repeats the explanation from " + captions.get(copy));
    captions.set(copy, slug);
  }
});

test("every article loads the same content-addressed motion stylesheet with its own actor treatment", async () => {
  const shipped = await read("pages-dist/editorial-motion.css");
  const hash = createHash("sha256").update(shipped).digest("hex");
  const sizedActors = new Set();
  postcss.parse(shipped).walkRules(rule => {
    for (const [, actor] of rule.selector.matchAll(/\[data-explainer-actor\s*=\s*["']?([\w-]+)["']?\]/g)) sizedActors.add(actor);
  });
  const used = new Set();
  for (const slug of routes) {
    const dom = htmlParser.parse(await read("pages-dist/blog/" + slug + "/index.html"));
    const style = one(dom, 'head link[rel="stylesheet"][href^="/editorial-motion.css"]');
    assert.equal(style.getAttribute("href"), "/editorial-motion.css?v=" + hash);
    const actor = one(dom, "figure.explainer-hero [data-explainer-actor]").getAttribute("data-explainer-actor");
    assert.ok(sizedActors.has(actor), slug + ": the shared stylesheet must know how this moving element illustrates the change");
    assert.ok(!used.has(actor), slug + ": repeating the same moving element cannot substitute for an article-specific change");
    used.add(actor);
  }
});

for (const [sheet, view] of [["editorial-motion", "--explainer-sheet"], ["route-press", "--press-tool-view"]]) {
  test(sheet + " gates the native and paused fallback clocks on complementary feature checks", async () => {
    const css = postcss.parse(await read("public/" + sheet + ".css"));
    const isEssay = sheet === "editorial-motion";
    const native = "(animation-timeline: scroll(root block)) and (view-timeline-name: " + view + ") and (animation-range: 0px 10px)";
    const clocks = new Set();
    css.walkDecls(/^(animation|animation-name|animation-timeline)$/, decl => {
      if (decl.value === "none") return;
      const rule = decl.parent, media = [], supports = [];
      for (let node = rule.parent; node; node = node.parent) {
        if (node.name === "media") media.push(node.params);
        if (node.name === "supports") supports.push(node.params);
      }
      const context = media.join(" ");
      for (const condition of [/\bscreen\b/, /prefers-reduced-motion:\s*no-preference/, /forced-colors:\s*none/]) {
        assert.match(context, condition, rule.selector + " animates only in an eligible presentation");
      }
      assert.equal(supports.length, 1);
      const fallback = supports[0] === "not (" + native + ")";
      assert.ok(fallback || supports[0] === native, "clock requires the exact three-feature gate or its negation");
      if (fallback) {
        assert.equal(decl.prop, "animation");
        assert.match(decl.value, /\b1s\b.*var\(--editorial-offset,\s*0s\).*both paused$/);
      } else {
        assert.match(context, /scripting:\s*enabled/);
        if (decl.prop === "animation") assert.match(decl.value, /\bauto\b.*\bboth$/);
      }
      for (const selector of rule.selectors) {
        if (fallback) assert.match(selector, /\[data-editorial-scrub\]/, "only JS can positively enable this visible figure");
        if (isEssay && !fallback) {
          assert.match(selector, /\[data-story-global-control\]\[aria-pressed=["']?false["']?\]:not\(\[hidden\]\)/);
        } else if (!isEssay) {
          assert.match(selector, /html\[data-press-motion\] \.route-press-hero /);
        }
        assert.match(selector, isEssay ? /\[data-explainer-(?:actor|trace)\]$/ : /\[data-press-actor\]$/, "only move the mark");
      }
      assert.doesNotMatch(decl.value, /\binfinite\b/);
      clocks.add((fallback ? "fallback " : "native ") + decl.prop);
    });
    assert.deepEqual([...clocks].sort(), ["fallback animation", "native animation", "native animation-timeline"]);
  });
}

test("chapter seams and sources stay printed while the explainer carries the motion", async () => {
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
  if (takesMotion.length) {
    const editorial = postcss.parse(await read("pages-dist/editorial-motion.css"));
    const settled = [];
    editorial.walkDecls("animation", decl => {
      if (decl.value === "none" && decl.parent.parent === editorial) settled.push(decl.parent.selector);
    });
    for (const layer of [".edition-seam", ".edition-colophon__art"]) {
      assert.ok(settled.some(selector => selector.includes(layer) && selector.includes(".edition-ink-near") && selector.includes(".edition-ink-far")),
        layer + " stays still even in a motion-capable browser");
    }
    assert.ok(cancelsMotion.some(d => /\[data-story-global-control\]\[aria-pressed=["']true["']\]/.test(d.selector)), "the reader's Still view must override any legacy paper motion");
    assert.ok(cancelsMotion.some(d => /\[data-story-global-control\]\[aria-pressed\]\[hidden\]/.test(d.selector)), "a disabled runtime still overrides any legacy paper motion");
    for (const environment of [/prefers-reduced-motion:\s*reduce\b/, /forced-colors:\s*active/, /\bprint\b/]) {
      assert.ok(cancelsMotion.some(d => environment.test(d.media)), "settled ink under " + environment);
    }
  }
  css.walkDecls(decl => {
    assert.notEqual(decl.prop, "scroll-snap-type", "illustrations must not take control of page navigation");
    if (decl.prop === "animation" || decl.prop === "animation-iteration-count") assert.doesNotMatch(decl.value, /\binfinite\b/);
  });
});

for (const article of blogArticles) {
  test(article.slug + " prints its semantic explainer, chapter seams, chapter stills and source colophon in reading order", async () => {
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
    const hero = one(sheet, "figure.explainer-hero[data-explainer-hero]");
    assert.equal(cover.querySelector("figure.explainer-hero"), hero, "the explainer belongs to the opening");
    assert.equal(hero.getAttribute("data-explainer-hero"), article.slug);
    assert.equal(sheet.querySelector("[data-editorial-scrub]"), null, "a printed essay never opts itself into the fallback");
    assert.deepEqual(cover.querySelectorAll("h1, figure[data-explainer-hero], .article-deck"), [one(cover, "h1"), hero, one(cover, ".article-deck")],
      "the static reading order gives the title, its illustration, then the deck");
    assert.equal(cover.querySelector('.edition-cover__art, [data-edition-phase="cover"]'), null, "the retired decorative cover must not compete with the explainer");
    const diagram = one(hero, "svg.explainer-hero__diagram");
    assert.equal(diagram.getAttribute("role"), "img");
    assert.ok(!diagram.closest('[aria-hidden="true"], [hidden], details'), "the static explainer must be available without motion or interaction");
    const caption = one(hero, "figcaption");
    assert.equal(caption.parentNode, hero);
    const explanation = explainerHeroes[article.slug];
    assert.equal(one(caption, ".explainer-hero__title").text, explanation.title);
    assert.equal(one(caption, ".explainer-hero__description").text, explanation.description);
    const title = one(diagram, "title"), description = one(diagram, "desc");
    assert.equal(description.text, explanation.alt, "the static SVG alternative describes this article's example");
    for (const [node, attribute] of [[title, "aria-labelledby"], [description, "aria-describedby"]]) {
      assert.ok(node.text.trim() && node.id, "SVG title and description must carry readable text and unique IDs");
      // Both title+description via aria-labelledby, or separate name and description
      // references, expose the same static information without JavaScript.
      const references = (diagram.getAttribute(attribute) ?? "") + " " + (diagram.getAttribute("aria-labelledby") ?? "");
      assert.ok(references.trim().split(/\s+/).includes(node.id), "the SVG must reference " + node.id);
      assert.equal(one(dom, '[id="' + node.id + '"]'), node);
    }
    for (const state of ["before", "change", "after"]) {
      const stage = one(diagram, "g.explainer-hero__" + state);
      assert.ok(stage.querySelector(geometry), "the " + state + " stage has static geometry");
    }
    const actor = one(diagram, "[data-explainer-actor]");
    assert.ok(actor.getAttribute("data-explainer-actor").trim(), "the moving element has a specific role in the example");
    assert.ok(actor.rawTagName !== "text" && !actor.querySelector("text"), "moving part of the story never moves a label with it");
    assert.equal(hero.querySelector("iframe, canvas, video, object"), null, "the complete opening figure works without a player");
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
