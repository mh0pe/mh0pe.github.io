import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { tsImport } from "tsx/esm/api";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const { syndicatedCopies, syndicatedSlugs, syndicationPlatforms, unsyndicatedSlugs } =
  await tsImport(new URL("app/data/syndication.ts", root).href, import.meta.url);
const { blogArticles } = await tsImport(new URL("app/data/blog.ts", root).href, import.meta.url);
const allLive = Number.MAX_SAFE_INTEGER;

test("every essay has a copy plan or is listed as site-only, and every plan names an essay", () => {
  assert.deepEqual([...syndicatedSlugs, ...unsyndicatedSlugs].sort(), blogArticles.map((article) => article.slug).sort());
  for (const slug of unsyndicatedSlugs) assert.deepEqual(syndicatedCopies(slug), [], slug);
});

test("a site-only essay shows no copies row", async () => {
  for (const slug of unsyndicatedSlugs) {
    assert.ok(!(await read(`pages-dist/blog/${slug}/index.html`)).includes('class="article-syndication"'), slug);
  }
});

test("scheduled copies link only from their 17:00 UTC release", () => {
  const before = syndicatedCopies("where-the-proof-stops", Date.parse("2026-12-03T16:59:59Z"));
  const after = syndicatedCopies("where-the-proof-stops", Date.parse("2026-12-03T17:00:00Z"));
  assert.deepEqual(before.map((copy) => copy.platform), ["devto", "hashnode", "hackernoon", "dailydev"]);
  assert.deepEqual(before.map((copy) => copy.status), ["scheduled", "live", "in-review", "scheduled"]);
  assert.ok(before.every((copy) => (copy.status === "live") === (copy.href !== null)));
  assert.deepEqual(after.map((copy) => copy.status), ["live", "live", "in-review", "live"]);
  assert.equal(after[0].href, "https://dev.to/mh0pe/turbolean-compiler-proof-coverage-450b");
  assert.equal(after[3].href, "https://daily.dev/posts/pq13t2hfe");
});

test("each exported essay links its live copies and dims the rest", async () => {
  const now = Date.now();
  for (const slug of syndicatedSlugs) {
    const html = await read(`pages-dist/blog/${slug}/index.html`);
    const row = html.match(/<div class="article-syndication">[\s\S]*?<\/ul><\/div>/)?.[0];
    assert.ok(row, `${slug} has a copies row`);
    const items = [...row.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, item]) => item);
    assert.equal(items.length, syndicationPlatforms.length, slug);
    const planned = syndicatedCopies(slug, allLive);
    items.forEach((item, index) => {
      const copy = planned[index];
      assert.ok(item.includes(`data-icon="${copy.platform}"`), `${slug}: ${copy.platform} icon`);
      if (copy.status === "in-review") {
        assert.match(item, /^<span class="article-syndication__pending"/, `${slug}: ${copy.platform} is dimmed`);
        return;
      }
      if (item.startsWith("<a ")) {
        assert.ok(item.includes(`href="${copy.href}"`), `${slug}: ${copy.platform} link`);
        assert.match(item, /target="_blank" rel="noopener syndication"/);
        assert.ok(!copy.liveFrom || Date.parse(copy.liveFrom) <= now, `${slug}: ${copy.platform} linked before release`);
      } else {
        assert.match(item, /^<span class="article-syndication__pending"/, `${slug}: ${copy.platform}`);
        assert.ok(copy.liveFrom && item.includes(`data-live-from="${copy.liveFrom}"`), `${slug}: ${copy.platform} release time`);
        // Allow for a build that straddles the release minute.
        assert.ok(Date.parse(copy.liveFrom) > now - 15 * 60_000, `${slug}: ${copy.platform} still dimmed after release`);
      }
    });
    assert.ok(items[1].startsWith("<a ") && items[1].includes(`href="https://mh0pe.hashnode.dev/${slug}"`), `${slug}: Hashnode copy`);
  }
});

test("the footer marks each profile with a dimmed icon", async () => {
  const footer = (await read("pages-dist/index.html")).match(/<footer class="site-footer[\s\S]*?<\/footer>/)?.[0];
  assert.ok(footer);
  const icons = [...footer.matchAll(/<span class="site-footer__profile"><svg[^>]*data-icon="([a-z]+)"/g)].map(([, id]) => id);
  assert.deepEqual(icons, ["github", "github", "devto", "hashnode", "hackernoon", "dailydev", "rss"]);
  const svgs = [...footer.matchAll(/<span class="site-footer__profile">(<svg[^>]*>)/g)].map(([, tag]) => tag);
  assert.equal(svgs.length, 7);
  for (const tag of svgs) assert.match(tag, /style="vertical-align:middle;margin-right:0\.6em;opacity:0\.45"/);
});
