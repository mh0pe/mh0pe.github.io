import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const output = new URL("../pages-dist/", import.meta.url);
const pages = {
  "workspace-security": "/work/automated-security-helper/",
  "one-definition-many-agent-tools": "/work/automated-security-helper/",
  "reproducible-security-checks": "/work/automated-security-helper/",
  "security-feedback-where-you-work": "/work/automated-security-helper/",
  "zero-findings": "/work/automated-security-helper/",
  "slowest-shard": "/work/automated-security-helper/",
  "handoffs-that-carry-the-work": "/work/agent-systems/",
  "where-the-proof-stops": "/work/#turbolean-coverage",
  "integrity-bound-yarn-pnp-for-bazel": "/capabilities/#capability-rules-js-pnp",
  "typed-svg-dom": "/capabilities/#capability-lightpanda-svg",
  "aws-labs-mcp": "/capabilities/#capability-aws-labs-mcp",
  "cloud-runtime": "/capabilities/#capability-aws-cloud-runtime",
  "support-is-a-matrix": "/work/",
  "ash-github-actions": "/work/automated-security-helper/",
  "nix-on-windows": "/work/nix-windows/",
};

test("an essay offers one relevant project exit and a consistent author byline without JavaScript", async () => {
  const slugs = JSON.parse(await readFile(new URL("../app/data/blog-routes.json", import.meta.url), "utf8"));
  assert.deepEqual(Object.keys(pages).sort(), [...slugs].sort(), "classify each new essay explicitly");
  for (const [slug, href] of Object.entries(pages)) {
    const html = await readFile(new URL(`blog/${slug}/index.html`, output), "utf8");
    assert.match(html, /<p class="article-byline">By <a href="\/about\/">Madison Hope Steiner<\/a><\/p>/, slug);
    const exits = [...html.matchAll(/<a class="article-case-link" href="([^"]+)">([^<]+)/g)];
    assert.deepEqual(exits.map(([, url]) => url), [href], slug);
    if (href === "/work/") assert.equal(exits[0][2].trim(), "Browse all four projects");
    const [path, fragment] = href.split("#");
    const destination = await readFile(new URL(path.slice(1) + "index.html", output), "utf8");
    if (fragment) assert.ok(destination.includes(`id="${fragment}"`), href);
  }
});
