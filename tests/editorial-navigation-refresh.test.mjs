import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import htmlParser from "next/dist/compiled/node-html-parser/index.js";

const read = path => readFile(new URL("../pages-dist/" + path, import.meta.url), "utf8");

test("the homepage leads with a flagship case and keeps recent work and capabilities reachable", async () => {
  const html = await read("index.html");
  const flagship = html.indexOf('id="project-automated-security-helper"');
  const recent = html.indexOf('id="recent-work-graphics"');
  assert.ok(flagship > html.indexOf('id="work"') && recent > flagship);
  const first = html.slice(flagship, recent);
  const caseLink = first.indexOf('href="/work/automated-security-helper/"');
  assert.ok(caseLink >= 0 && caseLink < first.indexOf('class="landing-project__visual"'));
  assert.match(html, /href="\/capabilities\/"/);
});

test("writing leads with a featured essay before topic controls and gives each catalog card one link", async () => {
  const html = await read("blog/index.html");
  const topics = html.indexOf('class="journal-topics"');
  assert.ok(topics > html.indexOf('class="journal-feature"'));
  const entries = [...html.matchAll(/<article class="journal-entry"[\s\S]*?<\/article>/g)].map(([entry]) => entry);
  assert.ok(entries.length > 0);
  for (const entry of entries) {
    assert.equal((entry.match(/<a\b/g) ?? []).length, 1);
    assert.match(entry, /<h3><a class="journal-entry__link" href="\/blog\//);
    assert.match(entry, /<svg\b/);
  }
});

test("article scenes put the reading cue before the art, with one global still control and optional keys", async () => {
  const html = await read("blog/security-feedback-where-you-work/index.html");
  assert.equal((html.match(/data-story-quiet="true"/g) ?? []).length, 1);
  const scenes = [...html.matchAll(/<figure class="article-story [\s\S]*?<\/figure>/g)].map(([scene]) => scene);
  assert.equal(scenes.length, 3);
  for (const scene of scenes) {
    const cue = scene.indexOf('class="article-story__lead-in"');
    assert.ok(cue >= 0 && cue < scene.indexOf('class="article-story__viewport"'));
    assert.match(scene, /<details class="article-story__guide-disclosure"><summary>Diagram key<\/summary>/);
    assert.doesNotMatch(scene, /data-story-quiet/);
  }
});

test("topic-specific browser titles keep the authored essay headline", async () => {
  for (const [slug, title, headline] of [
    ["where-the-proof-stops", "TurboLean compiler proof coverage", "Where does the proof stop?"],
    ["support-is-a-matrix", "ESP-IDF Rust binding compatibility", "Support is a matrix, not a version number."],
  ]) {
    const html = await read("blog/" + slug + "/index.html");
    assert.ok(html.includes("<title>" + title + " | Madison Hope Steiner</title>"), slug);
    assert.deepEqual(htmlParser.parse(html).querySelectorAll("h1").map(node => node.text), [headline], slug);
  }
});
