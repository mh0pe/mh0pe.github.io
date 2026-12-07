import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { tsImport } from "tsx/esm/api";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const origin = "https://mh0pe.github.io";
const { blogArticles, articlePath } = await tsImport(new URL("app/data/blog.ts", root).href, import.meta.url);
const { linkedinWriting, articleLinkedInThreads, caseStudyLinkedInThreads, linkedinHrefs } =
  await tsImport(new URL("app/data/linkedin-writing.ts", root).href, import.meta.url);
const { articleDates, formatDay, schemaDateTime } = await tsImport(new URL("app/data/article-dates.ts", root).href, import.meta.url);

const schema = (html) => [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  .flatMap(([, json]) => { const parsed = JSON.parse(json); return parsed["@graph"] ?? [parsed]; });
const crumbs = (html) => {
  const lists = schema(html).filter((record) => record["@type"] === "BreadcrumbList");
  assert.equal(lists.length, 1, "exactly one BreadcrumbList per page");
  return lists[0].itemListElement.map((item) => [item.position, item.name, item.item]);
};
const exported = (path) => read("pages-dist" + (path === "/" ? "/index.html" : path + "index.html"));

const sections = [
  ["/work/", "Projects"], ["/blog/", "Writing"], ["/proof/", "Evidence"], ["/decisions/", "Decisions"],
  ["/method/", "Philosophy"], ["/capabilities/", "Capabilities"], ["/models/", "Models"],
  ["/about/", "Experience"], ["/credentials/", "Credentials"],
];

test("Google sees one plain site name: WebSite.name and og:site_name are the personal name", async () => {
  for (const path of ["/", "/work/", "/blog/", "/blog/zero-findings/"]) {
    const html = await exported(path);
    assert.match(html, /<meta property="og:site_name" content="Madison Hope Steiner"\/?>/, path);
    assert.doesNotMatch(html, /Open-Source Systems Portfolio/, path);
  }
  const website = schema(await exported("/")).find((record) => record["@type"] === "WebSite");
  assert.equal(website.name, "Madison Hope Steiner");
  assert.deepEqual(website.alternateName, ["Madison Steiner", "mh0pe"]);
});

test("every section index carries a two-step BreadcrumbList with the navigation's label", async () => {
  for (const [path, label] of sections) {
    assert.deepEqual(crumbs(await exported(path)), [[1, "Home", origin + "/"], [2, label, origin + path]], path);
  }
});

test("articles and case studies extend the same trail: Home › Writing or Home › Projects", async () => {
  for (const article of blogArticles) {
    const path = articlePath(article);
    assert.deepEqual(crumbs(await exported(path)), [
      [1, "Home", origin + "/"], [2, "Writing", origin + "/blog/"], [3, article.title, origin + path],
    ], path);
  }
  for (const id of ["automated-security-helper", "cloudformation-guard", "nix-windows", "agent-systems"]) {
    const html = await exported(`/work/${id}/`);
    const trail = crumbs(html);
    assert.deepEqual(trail.slice(0, 2), [[1, "Home", origin + "/"], [2, "Projects", origin + "/work/"]], id);
    assert.equal(trail[2][2], `${origin}/work/${id}/`);
    assert.match(html, /<nav class="section-code case-breadcrumb" aria-label="Breadcrumb"><ol><li><a href="\/">Home<\/a><\/li><li><a href="\/work\/">Projects<\/a><\/li><li aria-current="page">/, id);
    assert.doesNotMatch(html, />Selected work<\/a>/, id);
  }
});

test("LinkedIn writing is woven into pages: at most three pieces, real sections, referrer sent", async () => {
  const sectionIds = new Map(blogArticles.map((article) => [article.slug, new Set([...article.sections.map((s) => s.id), "takeaway"])]));
  for (const [slug, threads] of Object.entries(articleLinkedInThreads)) {
    assert.ok(sectionIds.has(slug), slug + " is a published article");
    for (const thread of threads) assert.ok(sectionIds.get(slug).has(thread.at), `${slug}#${thread.at}`);
    const hrefs = linkedinHrefs(threads);
    const article = blogArticles.find((candidate) => candidate.slug === slug);
    const total = new Set([...hrefs, ...(article.linkedinPost ? [article.linkedinPost.href] : [])]);
    assert.ok(total.size >= 1 && total.size <= 3, `${slug} links ${total.size} LinkedIn pieces`);
    const html = await exported(articlePath(article));
    for (const href of hrefs) {
      assert.ok(html.includes(`href="${href}" target="_blank" rel="noopener"`), `${slug} links ${href}`);
    }
    const posting = schema(html).find((record) => record["@type"] === "BlogPosting");
    assert.deepEqual(posting.mentions.map((mention) => mention.url).sort(), [...hrefs].sort(), slug);
  }
  for (const [id, thread] of Object.entries(caseStudyLinkedInThreads)) {
    const hrefs = linkedinHrefs([thread]);
    assert.ok(hrefs.length >= 1 && hrefs.length <= 3, id);
    const html = await exported(`/work/${id}/`);
    for (const href of hrefs) assert.ok(html.includes(`href="${href}" target="_blank" rel="noopener"`), `${id} links ${href}`);
  }
  for (const writing of Object.values(linkedinWriting)) {
    assert.match(writing.href, /^https:\/\/www\.linkedin\.com\/(pulse\/[a-z0-9-]+\/|feed\/update\/urn:li:activity:\d{19}\/)$/);
    assert.match(writing.published, /^2026-\d{2}-\d{2}$/);
  }
});

test("outbound links always send the referrer", async () => {
  for (const path of ["/", "/blog/zero-findings/", "/work/nix-windows/", "/credentials/"]) {
    const html = await exported(path);
    assert.match(html, /<meta name="referrer" content="no-referrer-when-downgrade"\/?>/, path);
    assert.doesNotMatch(html, /noreferrer/, path);
  }
});

test("homepage writing tiles show their posting dates and link the LinkedIn writing behind them", async () => {
  const home = await exported("/");
  const section = home.match(/<section class="shell landing-writing"[\s\S]*?<\/section>/)?.[0] ?? "";
  const tiles = [...section.matchAll(/<article id="post-[^"]+">([\s\S]*?)<\/article>/g)].map(([, tile]) => tile);
  assert.deepEqual(tiles.map(tile => tile.match(/<h3><a href="\/blog\/([^/]+)\/">/)?.[1]), [
    "zero-findings", "handoffs-that-carry-the-work", "typed-svg-dom",
  ]);
  for (const tile of tiles) {
    const slug = tile.match(/<h3><a href="\/blog\/([^/]+)\/">/)?.[1];
    assert.ok(blogArticles.some((article) => article.slug === slug), slug);
    const { published } = articleDates(slug);
    assert.ok(tile.includes(`Posted <time dateTime="${published}">${formatDay(published)}</time>`), slug);
    const links = [...tile.matchAll(/<a href="(https:[^"]+)" target="_blank" rel="noopener" data-linkedin-kind="(?:article|post)">[\s\S]*?opens in a new tab[\s\S]*?<\/a>/g)].map(([, href]) => href);
    assert.deepEqual(links, linkedinHrefs(articleLinkedInThreads[slug]), slug);
    assert.ok(links.length >= 1 && links.length <= 3, slug);
  }
});

test("indexable pages allow full snippets and large previews; the blog index dates every essay", async () => {
  for (const path of ["/", "/blog/", "/blog/zero-findings/", "/work/nix-windows/", "/credentials/"]) {
    const html = await exported(path);
    assert.match(html, /<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"\/>/, path);
  }
  for (const path of ["/evidence/", "/career/"]) {
    assert.match(await exported(path), /<meta name="robots" content="noindex, follow"\/>/, path);
  }
  const blog = await exported("/blog/");
  const posts = schema(blog).find((record) => record["@type"] === "Blog").blogPost;
  assert.equal(posts.length, blogArticles.length);
  for (const article of blogArticles) {
    const { published } = articleDates(article.slug);
    assert.ok(blog.includes(`Posted <time dateTime="${published}">${formatDay(published)}</time>`), article.slug);
    const record = posts.find((post) => post.url === origin + articlePath(article));
    assert.equal(record.datePublished, schemaDateTime(published), article.slug);
    assert.equal(record.description, article.deck, article.slug);
  }
});
