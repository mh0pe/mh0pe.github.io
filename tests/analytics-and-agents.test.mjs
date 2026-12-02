import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { tsImport } from "tsx/esm/api";
import { discoverExportCatalog } from "../tools/export-catalog.mjs";

const root = new URL("../", import.meta.url);
const output = new URL("../pages-dist/", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const artifact = (path) => readFile(new URL(path, output), "utf8");

const POLICY =
  "default-src 'self'; base-uri 'self'; connect-src 'self' https://us.i.posthog.com https://us-assets.i.posthog.com; font-src 'self'; form-action 'self'; img-src 'self' data:; object-src 'none'; script-src 'self' 'unsafe-inline' https://us-assets.i.posthog.com; style-src 'self' 'unsafe-inline'; worker-src 'self' blob: data:";

const EVENTS = [
  "outbound_link_clicked",
  "contact_link_clicked",
  "feed_link_clicked",
  "agent_file_link_clicked",
  "details_toggled",
  "theme_changed",
  "writing_filtered",
  "video_toggled",
  "figure_replayed",
  "capability_selected",
  "capability_history_changed",
  "article_read",
  "page_not_found",
];

async function exists(url) {
  try {
    await access(url);
    return true;
  } catch {
    return false;
  }
}

test("the meta policy and the export agree, and PostHog's pinned US hosts are the only other origins", async () => {
  const layout = await read("app/layout.tsx");
  const exporter = await read("tools/export-github-pages.mjs");
  assert.match(layout, new RegExp(`content="${POLICY.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
  assert.ok(exporter.includes(JSON.stringify(POLICY)), "export validates the same policy");
  assert.doesNotMatch(POLICY, /\*/, "no wildcard origins");
});

test("PostHog ships as one pinned same-origin script on every exported document", async (t) => {
  const script = new URL("analytics.js", output);
  if (!(await exists(script))) {
    assert.notEqual(process.env.GITHUB_ACTIONS, "true", "the Pages release must include analytics");
    t.skip("no PostHog settings in this local build");
    return;
  }
  const bytes = await readFile(script);
  const version = createHash("sha256").update(bytes).digest("hex");
  const source = bytes.toString("utf8");
  assert.ok(bytes.length < 24_000, `the analytics runtime is ${bytes.length} bytes`);
  const sdkName = source.match(/"\/(analytics-sdk-[0-9a-f]{16}\.js)"/)?.[1];
  assert.ok(sdkName, "the SDK loads as a separate, content-named script");
  const sdk = await readFile(new URL(sdkName, output));
  assert.equal(createHash("sha256").update(sdk).digest("hex").slice(0, 16), sdkName.slice(14, 30));
  assert.match(sdk.toString("utf8"), /mhs:posthog-ready/);
  assert.doesNotMatch(source, /localhost|127\.0\.0\.1|import\(/);
  assert.match(source, /phc_[A-Za-z0-9]{20,}/);
  assert.ok(source.includes("https://us.i.posthog.com"));
  assert.ok(source.includes("https://mh0pe.github.io"), "only the production origin reports");
  assert.ok(source.includes("localStorage+cookie"), "cookie persistence is on");
  assert.ok(source.includes("2026-08-30"));
  for (const event of EVENTS) assert.ok(source.includes(event), event);

  const catalog = await discoverExportCatalog(fileURLToPath(output));
  for (const entry of catalog) {
    const html = await artifact(entry.output);
    const tags = html.match(/<script\b[^>]*data-static-runtime="analytics"[^>]*><\/script>/g) ?? [];
    assert.equal(tags.length, 1, entry.output);
    assert.match(tags[0], new RegExp(`src="/analytics\\.js\\?v=${version}"`), entry.output);
    assert.match(tags[0], /\bdefer\b/, entry.output);
    assert.doesNotMatch(tags[0], /type="module"/, entry.output);
  }
});

test("the Pages workflow configures the PostHog project for every release", async () => {
  const workflow = await read(".github/workflows/pages.yml");
  assert.match(workflow, /VITE_POSTHOG_PROJECT_TOKEN: phc_[A-Za-z0-9]{20,}\n/);
  assert.match(workflow, /VITE_POSTHOG_HOST: https:\/\/us\.i\.posthog\.com\n/);
});

test("event context describes each route the way the site is organized", async () => {
  const { pageContext, linkDestination, linkKind, eventText } = await tsImport(
    "../app/components/analytics-model.ts",
    import.meta.url,
  );
  assert.deepEqual(pageContext("/"), { page_type: "home", site_section: "home", content_slug: null });
  assert.deepEqual(pageContext("/blog/zero-findings/"), {
    page_type: "article",
    site_section: "blog",
    content_slug: "zero-findings",
  });
  assert.deepEqual(pageContext("/work/nix-windows/"), {
    page_type: "case_study",
    site_section: "work",
    content_slug: "nix-windows",
  });
  assert.equal(pageContext("/credentials/").page_type, "collection");
  assert.equal(pageContext("/anything", true).page_type, "not_found");

  assert.equal(linkDestination("www.linkedin.com"), "linkedin");
  assert.equal(linkDestination("lnkd.in"), "linkedin");
  assert.equal(linkDestination("github.com"), "github");
  assert.equal(linkDestination("awsmadi.github.io"), "github_pages");
  assert.equal(linkDestination("dev.to"), "dev");
  assert.equal(linkDestination("mh0pe.hashnode.dev"), "hashnode");
  assert.equal(linkDestination("hashnode.com"), "hashnode");
  assert.equal(linkDestination("hackernoon.com"), "hackernoon");
  assert.equal(linkDestination("daily.dev"), "daily_dev");
  assert.equal(linkDestination("example.org"), "other");

  assert.equal(linkKind("https://www.linkedin.com/in/madisonhsteiner"), "profile");
  assert.equal(linkKind("https://www.linkedin.com/pulse/missing-denominator-madison-hope-steiner-cissp-pgcnc/"), "article");
  assert.equal(linkKind("https://www.linkedin.com/feed/update/urn:li:activity:7512542207292153856/"), "post");
  assert.equal(linkKind("https://github.com/mh0pe"), "profile");
  assert.equal(linkKind("https://github.com/awslabs/automated-security-helper"), "repository");
  assert.equal(linkKind("https://github.com/awslabs/automated-security-helper/pull/640"), "pull_request");
  assert.equal(linkKind("https://example.org/a"), null);

  assert.equal(eventText("  Read\n the   case study "), "Read the case study");
  assert.equal(eventText(""), null);
  assert.equal(eventText("x".repeat(300))?.length, 120);
});

test("robots.txt grants every content signal to every agent", async () => {
  const robots = await artifact("robots.txt");
  assert.equal(robots, await read("public/robots.txt"));
  assert.match(robots, /^User-agent: \*\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\nAllow: \/$/m);
  assert.match(robots, /RESERVATIONS OF RIGHTS UNDER ARTICLE 4/);
  assert.match(robots, /^Sitemap: https:\/\/mh0pe\.github\.io\/sitemap\.xml$/m);
});

test("every exported page links a clean Markdown version of itself", async () => {
  const catalog = await discoverExportCatalog(fileURLToPath(output));
  let pages = 0;
  for (const entry of catalog) {
    const html = await artifact(entry.output);
    const alternate = html.match(/<link rel="alternate" type="text\/markdown" href="([^"]+)"[^>]*>/)?.[1];
    if (entry.output === "404.html") {
      assert.equal(alternate, undefined);
      continue;
    }
    pages += 1;
    assert.equal(alternate, `/${entry.output}.md`, entry.output);
    const markdown = await artifact(`${entry.output}.md`);
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.match(markdown, /^---\ntitle: "[^"]+"\n/, entry.output);
    assert.ok(markdown.includes(`\nurl: ${canonical}\n`), entry.output);
    assert.match(markdown, /\nauthor: "Madison Hope Steiner"\n(?:[a-z]+: .+\n)*---\n\n/, entry.output);
    assert.match(markdown, /^# .+/m, entry.output);
    assert.doesNotMatch(markdown, /<script|<svg|<\/?div|data-static-runtime|opens in a new tab/i, entry.output);
    assert.ok(markdown.length > 600, entry.output);
    if (entry.output.startsWith("blog/") && entry.output !== "blog/index.html") {
      assert.match(markdown, /\npublished: \d{4}-\d{2}-\d{2}\n/, entry.output);
    }
  }
  assert.equal(pages, catalog.length - 1);
});

test("llms.txt points agents at the Markdown versions and the full-site file", async () => {
  const llms = await artifact("llms.txt");
  assert.match(llms, /https:\/\/mh0pe\.github\.io\/blog\/zero-findings\/index\.html\.md/);
  assert.match(llms, /https:\/\/mh0pe\.github\.io\/llms-full\.txt/);
  const full = await artifact("llms-full.txt");
  const sources = [...full.matchAll(/^Source: (\S+)$/gm)].map((match) => match[1]);
  assert.ok(sources.includes("https://mh0pe.github.io/blog/zero-findings/"));
  assert.ok(sources.includes("https://mh0pe.github.io/"));
  assert.equal(new Set(sources).size, sources.length, "alias routes are not repeated");
  assert.equal(sources.length, 27);
});
