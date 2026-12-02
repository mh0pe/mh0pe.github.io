import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";

// IndexNow tells Bing and the other participating search engines that a URL is
// new or has changed. The key is public by design: search engines read it back from
// https://mh0pe.github.io/<key>.txt to confirm that the site sent the request.
export const indexNowHost = "mh0pe.github.io";
export const indexNowKey = "c6fb7dcb476b90e27fced94d329d965d";
export const indexNowKeyFile = `${indexNowKey}.txt`;
export const indexNowEndpoint = "https://api.indexnow.org/indexnow";
const origin = `https://${indexNowHost}`;

// Each sitemap URL with its <lastmod> date, or null when it carries none.
export function sitemapEntries(xml) {
  return new Map([...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]*)<\/lastmod>)?\s*<\/url>/g)]
    .map(([, url, lastmod]) => [url.trim(), lastmod?.trim() || null]));
}

export function sitemapUrls(xml) {
  return [...sitemapEntries(xml).keys()];
}

// A normal deployment submits only the URLs this push added to the sitemap or
// whose <lastmod> date it changed. The first deployment that carries the key
// file, or an explicit request, submits every URL once.
export function urlsToSubmit({ current, previous = null, all = false }) {
  const urls = sitemapUrls(current);
  for (const url of urls) {
    if (new URL(url).origin !== origin) throw new Error(`Sitemap URL is outside ${origin}: ${url}`);
  }
  if (all) return urls;
  if (previous === null) return [];
  const now = sitemapEntries(current);
  const before = sitemapEntries(previous);
  return urls.filter((url) => !before.has(url) || before.get(url) !== now.get(url));
}

export function indexNowPayload(urlList) {
  return { host: indexNowHost, key: indexNowKey, keyLocation: `${origin}/${indexNowKeyFile}`, urlList };
}

function gitShow(revision, path) {
  try {
    return execFileSync("git", ["show", `${revision}:${path}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return null;
  }
}

// Reads the sitemap and key file as they stood before this push. A revision
// that is absent, all zeroes, or not fetched yields nulls and submits nothing.
export function previousState(before) {
  if (!before || !/^[0-9a-f]{40}$/.test(before) || /^0+$/.test(before)) return { known: false, sitemap: null, hadKey: false };
  const sitemap = gitShow(before, "public/sitemap.xml");
  if (sitemap === null) return { known: false, sitemap: null, hadKey: false };
  return { known: true, sitemap, hadKey: gitShow(before, `public/${indexNowKeyFile}`) !== null };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const beforeIndex = args.indexOf("--before");
  const before = beforeIndex === -1 ? null : args[beforeIndex + 1];
  const current = await readFile(fileURLToPath(new URL("../public/sitemap.xml", import.meta.url)), "utf8");
  const previous = previousState(before);
  const all = args.includes("--all") || (previous.known && !previous.hadKey);
  const urls = urlsToSubmit({ current, previous: previous.sitemap, all });

  if (urls.length === 0) {
    console.log("IndexNow: no new or re-dated sitemap URLs in this deployment.");
  } else if (dryRun) {
    console.log(JSON.stringify(indexNowPayload(urls), null, 2));
  } else {
    const response = await fetch(indexNowEndpoint, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify(indexNowPayload(urls)),
    });
    console.log(`IndexNow: submitted ${urls.length} URL(s), HTTP ${response.status}`);
    // 200 is accepted; 202 is accepted while the key file is still being checked.
    if (response.status !== 200 && response.status !== 202) process.exitCode = 1;
  }
}
