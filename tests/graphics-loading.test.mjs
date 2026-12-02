import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { tsImport } from "tsx/esm/api";

const root = new URL("../", import.meta.url);
const load = path => tsImport(new URL(path, root).href, import.meta.url);
const { StoryScene } = await load("app/components/blog/motion/StoryScene.tsx");
const { motionStories } = await load("app/data/article-motion.ts");

function labels(story, frame) {
  const html = renderToStaticMarkup(React.createElement(StoryScene, { story, frame, id: "phone" }));
  return [...html.matchAll(/<text\b[^>]*\bdata-(?:mobile-label|compact-label)="[^"]*"[^>]*>([^<]+)<\/text>/g)].map(match => match[1]);
}

for (const [story, { chapters }] of Object.entries(motionStories)) {
  test(`${story} supplies in-graphic labels at phone widths in every resting pose`, () => {
    for (const { moment, frame } of chapters) assert.ok(labels(story, frame).length, moment);
  });
}

test("security feedback keeps the package, editor, and five scan outcomes labeled", () => {
  const marked = labels("security-feedback-where-you-work", 70);
  for (const label of [
    "Installed ASH package", "External", "dependencies", "src/api.py", "Finding 01",
    "Complete", "No findings", "Incomplete", "Cancelled", "Unavailable",
  ]) assert.ok(marked.includes(label), label);
});

test("the homepage renders new proof and scan-identity graphics and links without scripts", async () => {
  const html = await readFile(new URL("pages-dist/index.html", root), "utf8");
  const start = html.indexOf('id="recent-work-graphics"');
  assert.ok(start >= 0, "Recent work graphics are present in the exported homepage");
  const content = html.slice(start, html.indexOf("</section>", start));
  for (const expected of [
    'href="/blog/where-the-proof-stops/"', "Modeled translation", "Native execution",
    'href="/work/automated-security-helper/#image-identity"', "Local build", "Registry image",
  ]) assert.ok(content.includes(expected), expected);
});
