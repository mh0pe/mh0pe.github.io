import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const page = async (path) => (await readFile(new URL("../pages-dist/" + path + "index.html", import.meta.url), "utf8")).replaceAll("<!-- -->", "");
const before = (html, first, second) => {
  assert.ok(html.includes(first), "Expected " + first);
  assert.ok(html.indexOf(first) < html.indexOf(second), first + " should precede " + second);
};

test("the homepage leads with linked work before the stack", async () => {
  const html = await page("");
  before(html, 'class="opening-proof"', 'id="architecture-atlas"');
  assert.match(html, /class="opening-proof"[^>]*>[\s\S]{0,350}\/blog\/one-definition-many-agent-tools\//);
  assert.match(html, /href="#writing"[^>]*>Skip to writing/);
});

test("global navigation goes to indexes, including directly from a case", async () => {
  const html = await page("work/automated-security-helper/");
  const nav = html.match(/<nav[^>]*class="primary-nav"[\s\S]*?<\/nav>/)?.[0] ?? "";
  for (const path of ["/work/", "/about/", "/method/", "/blog/"]) assert.ok(nav.includes('href="' + path + '"'), path);
  assert.match(html, /href="\/work\/"[^>]*>Projects/);
  assert.doesNotMatch(nav, /aria-current="page"/);
  assert.match(await page("work/"), /href="\/work\/"[^>]+aria-current="page"/);
});

test("the Work index puts a concrete entry before secondary choices", async () => {
  const html = await page("work/");
  before(html, 'class="work-index-lead"', 'aria-label="Jump to a project"');
  assert.match(html, /class="work-index-lead"[\s\S]{0,2200}Automated Security Helper[\s\S]{0,1600}href="\/work\/automated-security-helper\//);
});

test("supporting landings place a scope, names, and a reading cue near entry", async () => {
  before(await page("about/"), 'class="experience-first-scope"', 'id="impact"');
  before(await page("capabilities/"), 'class="capability-name-index"', 'class="capability-atlas__map"');
  before(await page("models/"), 'class="model-reading-cue"', 'id="agent-collaboration"');
});

test("the credential catalog distinguishes professional certifications from learning badges", async () => {
  const html = await page("credentials/");
  const cards = [...html.matchAll(/<article class="credential-card">[\s\S]*?<\/article>/g)].map(([card]) => card);
  assert.equal(cards.length, 25);
  assert.ok(cards.some(card => card.includes("Certified Kubernetes Application Developer") && card.includes(">Professional certification<")));
  assert.ok(cards.some(card => card.includes("Data Protection") && card.includes(">Training badge<")));
  assert.ok(cards.some(card => card.includes("Early Adopter") && card.includes(">Recognition badge<")));
});

test("each essay offers its own interpretation and the media remains progressive", async () => {
  const slugs = ["zero-findings", "where-the-proof-stops", "slowest-shard", "support-is-a-matrix", "typed-svg-dom", "one-definition-many-agent-tools", "security-feedback-where-you-work", "workspace-security", "reproducible-security-checks", "handoffs-that-carry-the-work", "integrity-bound-yarn-pnp-for-bazel", "aws-labs-mcp", "cloud-runtime"];
  const cues = new Set();
  for (const slug of slugs) {
    const html = await page("blog/" + slug + "/");
    const clue = html.match(/<[^>]+class="story-reading-cue"[^>]*>([\s\S]{30,550}?)<\/p>/)?.[1];
    assert.ok(clue, slug + " is missing its authored reading cue");
    cues.add(clue);
    assert.match(html, /data-story-stage/, slug);
    assert.match(html, /article-story__still/, slug);
    assert.equal((html.match(/class="journal-related__card"/g) ?? []).length, 1, slug + " has one clear next essay");
  }
  assert.equal(cues.size, slugs.length);
});

test("the scan comparison links freshness to a decision before the conclusion", async () => {
  const html = await page("blog/zero-findings/");
  const freshness = html.match(/<figure[^>]+data-story-chapter="2"[\s\S]*?<\/figure>/)?.[0] ?? "";
  assert.ok(freshness.includes('data-scan-layer="decision"'), "the freshness frame carries the next step");
  assert.match(freshness, /Follow up/);
  assert.match(freshness, /Review within scope/);
});

test("edited scene stills show the changed variable or boundary without running the player", async () => {
  const expected = {
    "workspace-security": "Infrastructure · not scanned",
    "one-definition-many-agent-tools": "Check receiving tool",
    "reproducible-security-checks": "Newer DB vs. older DB",
    "security-feedback-where-you-work": "Untrusted workspace: stop before scanning",
    "handoffs-that-carry-the-work": "Older inputs still exist",
    "integrity-bound-yarn-pnp-for-bazel": "Same bytes, different mode",
    "typed-svg-dom": "Live radius: 12 to 24",
    "aws-labs-mcp": "Inspect without writing",
    "cloud-runtime": "jest-autoclean",
  };
  for (const [slug, label] of Object.entries(expected)) {
    const html = await page("blog/" + slug + "/");
    const stills = [...html.matchAll(/class="article-story__still"><svg[\s\S]*?<\/svg>/g)].map(match => match[0]);
    assert.ok(stills.some(svg => svg.includes(label)), slug + " should show " + label);
  }
});
