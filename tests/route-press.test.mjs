import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import htmlParser from "next/dist/compiled/node-html-parser/index.js";
import { tsImport } from "tsx/esm/api";
import { isPageExport } from "../tools/export-catalog.mjs";

const root = new URL("../", import.meta.url);
const output = new URL("pages-dist/", root);
const { routePress } = await tsImport(new URL("app/data/route-press.ts", root).href, import.meta.url);
const essays = JSON.parse(await readFile(new URL("app/data/blog-routes.json", root), "utf8"));
const canonical = {
  home: "index.html", work: "work/index.html", blog: "blog/index.html",
  ...Object.fromEntries(["automated-security-helper", "cloudformation-guard", "nix-windows", "agent-systems"].map(slug => [slug, "work/" + slug + "/index.html"])),
  ...Object.fromEntries(["about", "credentials", "proof", "capabilities", "method", "decisions", "models"].map(slug => [slug, slug + "/index.html"])),
  "not-found": "404.html",
};
const aliases = { "career/index.html": "about", "evidence/index.html": "proof" };
const byFile = new Map([...Object.entries(canonical).map(([id, file]) => [file, id]), ...Object.entries(aliases)]);
const one = (node, css) => {
  const matches = node.querySelectorAll(css);
  assert.equal(matches.length, 1, css + " should occur exactly once");
  return matches[0];
};
const readPage = async file => htmlParser.parse(await readFile(new URL(file, output), "utf8"));
const geometry = svg => JSON.stringify(svg.querySelectorAll("g[transform], path, rect, circle, ellipse, polygon, polyline, line").map(node =>
  [node.rawTagName, ...["transform", "d", "x", "y", "width", "height", "cx", "cy", "r", "rx", "ry", "x1", "x2", "y1", "y2", "points"].map(attr => node.getAttribute(attr))]));

test("the 15 distinct press subjects, both route aliases and 13 essays exhaust the published HTML inventory", async () => {
  assert.equal(Object.keys(canonical).length, 15);
  assert.equal(essays.length, 13);
  assert.deepEqual(Object.keys(routePress).sort(), Object.keys(canonical).sort());
  assert.equal(new Set(Object.values(routePress).map(item => item.label)).size, 15);
  assert.equal(new Set(Object.values(routePress).map(item => item.gesture)).size, 15);
  const expected = [...byFile.keys(), ...essays.map(slug => "blog/" + slug + "/index.html")].sort();
  assert.deepEqual((await readdir(output, { recursive: true })).filter(isPageExport).sort(), expected);
});

test("non-essay openings and endings carry real route-specific ink without displacing native content", async () => {
  const cssHash = createHash("sha256").update(await readFile(new URL("route-press.css", output))).digest("hex");
  const subjects = new Map();
  for (const [file, id] of byFile) {
    const document = await readPage(file);
    assert.equal(document.querySelector("[data-press-motion], [data-editorial-scrub]"), null, "script-free exports never opt in to illustration motion");
    const main = one(document, "main");
    assert.equal(main.getAttribute("data-route-edition"), id, file);
    assert.equal(one(document, 'link[rel="stylesheet"][href^="/route-press.css"]').getAttribute("href"), "/route-press.css?v=" + cssHash, file);
    const hero = one(main, ".route-press-hero"), end = one(main, ".route-press-end");
    assert.equal(main.querySelector(".route-press-hero, .route-press-end"), hero, file + " places the hero before the endpiece");
    assert.equal(main.childNodes.filter(node => node.nodeType === 1).at(-1), end, file + " ends the page content before footer navigation");
    assert.equal(main.querySelectorAll(".route-press__art").length, 2, file + " has one opening and one finish");
    assert.ok(!hero.hasAttribute("hidden") && hero.getAttribute("aria-hidden") !== "true", file + " keeps its introduction available without script");
    assert.equal(one(main, "h1"), one(hero, "h1"), file + " retains its real selectable heading inside the opening");
    assert.ok(one(hero, "h1").text.trim(), file + " heading must not depend on script or ink");
    assert.equal(end.getAttribute("aria-hidden"), "true");
    assert.equal(end.querySelector("a, button, h1, h2"), null, "no action or heading inside hidden art");
    const shapes = [hero, end].map((block, phase) => {
      assert.equal(block.getAttribute("data-route-press"), id);
      assert.equal(block.getAttribute("data-press-gesture"), routePress[id].gesture);
      const layer = one(block, ".route-press__art");
      assert.equal(layer.parentNode, block);
      assert.equal(layer.getAttribute("aria-hidden"), "true");
      assert.equal(layer.getAttribute("data-press-phase"), String(phase));
      const drawing = one(layer, "svg");
      assert.equal(drawing.parentNode, layer);
      assert.equal(drawing.getAttribute("data-press-drawing"), id);
      const actor = one(drawing, "[data-press-actor]");
      assert.equal(actor.getAttribute("data-press-actor"), id === "method" ? "trace" : "tool");
      assert.ok(actor.rawTagName !== "text" && !actor.querySelector("text"), file + " only moves a working part of the drawing");
      for (const group of [".press-far", ".press-near"]) {
        assert.ok(one(drawing, group).querySelector("path, rect, circle, ellipse, polygon, polyline, line"), file + " must print both ink layers without a player");
      }
      assert.equal(layer.querySelector("a, button, canvas, video, iframe, image"), null, file + " keeps all content and navigation native");
      return geometry(drawing);
    });
    assert.notEqual(shapes[0], shapes[1], id + " needs two distinct authored states, not a duplicated opening");
    if (Object.hasOwn(aliases, file)) {
      assert.deepEqual(shapes, subjects.get(id), file + " must faithfully use its canonical subject");
      const canonicalURL = "https://mh0pe.github.io/" + id + "/";
      assert.equal(one(document, 'link[rel="canonical"]').getAttribute("href"), canonicalURL);
    } else {
      for (const [other, pair] of subjects) {
        assert.notEqual(shapes[0], pair[0], id + " repeats the drawing of " + other);
        assert.notEqual(shapes[1], pair[1], id + " repeats the ending of " + other);
      }
      subjects.set(id, shapes);
    }
  }
  assert.equal(subjects.size, 15);
});

test("essays retain their own edition paper, without the non-essay press art or stylesheet", async () => {
  for (const slug of essays) {
    const document = await readPage("blog/" + slug + "/index.html");
    one(document, "main .edition-sheet");
    assert.equal(document.querySelector('[data-route-edition], [data-route-press], .route-press__art, link[href^="/route-press.css"]'), null, slug);
  }
});
