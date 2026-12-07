import {
  access,
  cp,
  lstat,
  mkdir,
  readFile,
  readdir,
  writeFile,
} from "node:fs/promises";
import { dirname, posix, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import { compactExportedStylesheets, sharedStylesheets } from "./export-stylesheets.mjs";
import { createRuntimeAssetPinner } from "./export-runtime-assets.mjs";
import {
  assertPolicyAllowsAnalytics,
  buildAnalyticsScripts,
  injectAnalytics,
  readAnalyticsConfig,
} from "./export-analytics.mjs";
import {
  addMarkdownAlternate,
  htmlToMarkdown,
  llmsFull,
  markdownHref,
  markdownOutput,
} from "./export-markdown.mjs";
import { stageAndPromoteDirectory } from "./staged-directory.mjs";
import { validateAttributionTransportFiles } from "./build-attribution-transport.mjs";
import attributionTransport from "../app/data/attribution-transport.json" with { type: "json" };
import blogRoutes from "../app/data/blog-routes.json" with { type: "json" };
import socialPages from "../app/data/social-pages.json" with { type: "json" };

const EXPECTED_ORIGIN = "https://mh0pe.github.io";
const toolsDirectory = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(toolsDirectory, "..");
const serverEntry = resolve(projectRoot, "dist/server/index.js");
const clientDirectory = resolve(projectRoot, "dist/client");
const acceptedOutputDirectory = resolve(projectRoot, "pages-dist");
let outputDirectory = acceptedOutputDirectory;
const NOT_FOUND_TITLE = "Page not found | Madison Hope Steiner";
const SITE_AUTHOR = "Madison Hope Steiner";
const SITE_NAME = "Madison Hope Steiner | Principal AI Architect";
// Mirrors the meta policy in app/layout.tsx. PostHog's US ingestion and asset
// hosts are the only third-party origins: the SDK itself ships same-origin.
const CONTENT_SECURITY_POLICY =
  "default-src 'self'; base-uri 'self'; connect-src 'self' https://us.i.posthog.com https://us-assets.i.posthog.com; font-src 'self'; form-action 'self'; img-src 'self' data:; object-src 'none'; script-src 'self' 'unsafe-inline' https://us-assets.i.posthog.com; style-src 'self' 'unsafe-inline'; worker-src 'self' blob: data:";
const NOT_FOUND_DESCRIPTION =
  "The requested path does not exist. Continue through Madison Hope Steiner's open-source systems work or public GitHub profiles.";
const attributionArchiveFiles = new Set(attributionTransport.archive.map((chunk) => `${chunk.sha256}.json`));
const routeManifest = [
  { pathname: "/", output: "index.html" },
  { pathname: "/blog", output: "blog/index.html" },
  ...blogRoutes.map((slug) => ({ pathname: "/blog/" + slug, output: "blog/" + slug + "/index.html" })),
  { pathname: "/work", output: "work/index.html" },
  {
    pathname: "/work/automated-security-helper",
    output: "work/automated-security-helper/index.html",
  },
  {
    pathname: "/work/cloudformation-guard",
    output: "work/cloudformation-guard/index.html",
  },
  { pathname: "/work/nix-windows", output: "work/nix-windows/index.html" },
  { pathname: "/work/agent-systems", output: "work/agent-systems/index.html" },
  { pathname: "/proof", output: "proof/index.html" },
  { pathname: "/about", output: "about/index.html" },
  { pathname: "/credentials", output: "credentials/index.html" },
  { pathname: "/decisions", output: "decisions/index.html" },
  { pathname: "/method", output: "method/index.html" },
  { pathname: "/capabilities", output: "capabilities/index.html" },
  { pathname: "/models", output: "models/index.html", modelExplorer: true },
  {
    pathname: "/evidence",
    output: "evidence/index.html",
    canonicalPath: "/proof/",
  },
  { pathname: "/career", output: "career/index.html", canonicalPath: "/about/" },
];

function invariant(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function validateOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL ?? EXPECTED_ORIGIN;
  const parsed = new URL(configured);

  invariant(
    parsed.origin === EXPECTED_ORIGIN &&
      (parsed.pathname === "/" || parsed.pathname === "") &&
      parsed.search === "" &&
      parsed.hash === "",
    `NEXT_PUBLIC_SITE_URL must be exactly ${EXPECTED_ORIGIN}`,
  );

  process.env.NEXT_PUBLIC_SITE_URL = EXPECTED_ORIGIN;
}

function validateOutputTarget() {
  invariant(
    dirname(outputDirectory) === projectRoot &&
      outputDirectory === resolve(projectRoot, "pages-dist"),
    "Refusing to replace an output directory outside this project.",
  );
}

async function assertRegularTree(directory, label) {
  async function visit(current) {
    const entries = await readdir(current, { withFileTypes: true });

    for (const entry of entries) {
      const path = resolve(current, entry.name);
      const metadata = await lstat(path);
      const display = relative(projectRoot, path);

      invariant(
        !metadata.isSymbolicLink(),
        `${label} contains a symbolic link: ${display}`,
      );
      invariant(
        !metadata.isFile() || metadata.nlink === 1,
        `${label} contains a hard-linked file: ${display}`,
      );

      if (metadata.isDirectory()) {
        await visit(path);
      }
    }
  }

  await visit(directory);
}

function shouldCopyClientAsset(source) {
  const path = relative(clientDirectory, source);
  if (!path) {
    return true;
  }

  const parts = path.split(sep);
  const name = parts.at(-1);
  if (parts[0] === "attribution") {
    return parts.length === 1 || (parts.length === 2 && attributionArchiveFiles.has(name));
  }
  const isSupersededLogoSource =
    parts[0] === "logos" &&
    (parts[1] === "normalized" || name?.endsWith(".jpg"));
  const retiredClientPrefixes = [
    "ActiveNav-",
    "ContributionCardPlayer-",
    "ContributionConstellation-",
    "HeroSignalGraphic-",
    "ProjectConstellationBackdrop-",
    "graph-loaders-",
    "lineage-focus-",
    "scroll-activity-",
    "use-reduced-motion-",
  ];
  const isRetiredClientAsset =
    parts[0] === "assets" &&
    retiredClientPrefixes.some((prefix) => name?.startsWith(prefix));

  return (
    !parts.includes(".vite") &&
    name !== "_headers" &&
    name !== ".assetsignore" &&
    path !== "og-v2.png" &&
    path !== "portfolio.css" &&
    !isRetiredClientAsset &&
    !isSupersededLogoSource
  );
}

async function render(worker, pathname, expectedStatus) {
  const response = await worker.fetch(
    new Request(new URL(pathname, EXPECTED_ORIGIN), {
      headers: {
        accept: "text/html",
        host: "mh0pe.github.io",
        "x-forwarded-host": "mh0pe.github.io",
        "x-forwarded-proto": "https",
      },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
      IMAGES: {
        input() {
          throw new Error(
            "Static export cannot use the Worker image optimizer.",
          );
        },
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );

  invariant(
    response.status === expectedStatus,
    `${pathname} rendered with ${response.status}; expected ${expectedStatus}.`,
  );
  invariant(
    /^text\/html\b/i.test(response.headers.get("content-type") ?? ""),
    `${pathname} did not render an HTML response.`,
  );

  return response.text();
}

function htmlTags(html, name) {
  return html.match(new RegExp(`<${name}\\b[^>]*>`, "gi")) ?? [];
}

function attribute(tag, name) {
  const match = tag.match(
    new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)')`, "i"),
  );
  const value = match?.[1] ?? match?.[2] ?? null;
  if (value === null) {
    return null;
  }

  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, codePoint) =>
      String.fromCodePoint(Number.parseInt(codePoint, 16)),
    )
    .replace(/&#([0-9]+);/g, (_, codePoint) =>
      String.fromCodePoint(Number.parseInt(codePoint, 10)),
    )
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
}

function stripVinextRuntime(html) {
  return html
    .replace(/<link\b[^>]*>/gi, (tag) =>
      attribute(tag, "rel")?.toLowerCase() === "modulepreload" ? "" : tag,
    )
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (tag) => {
      const type = attribute(tag, "type")?.toLowerCase();
      const runtime = attribute(tag, "data-static-runtime");
      const src = attribute(tag, "src");
      const isStaticRuntime =
        (runtime === "theme-bootstrap" && src === null) ||
        (runtime === "persona-bootstrap" && src === null) ||
        (runtime === "theme" && src?.startsWith("/theme.js?") === true) ||
        (runtime === "interactions" && src?.startsWith("/interactions.js?") === true) ||
        (runtime === "journal" && src?.startsWith("/journal.js?") === true) ||
        (runtime === "article-scroll" && src === "/article-scroll.js?v=20261007-living-feature");
      return type === "application/ld+json" || isStaticRuntime ? tag : "";
    });
}

function escapeHtmlAttribute(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function metadataIdentity(key) {
  const separator = key.indexOf(":");
  return [key.slice(0, separator), key.slice(separator + 1)];
}

function normalizeNotFoundMetadata(html) {
  const card = socialPages.find(page => page.path === "/404.html");
  invariant(card?.image && card.alt, "404 social card is missing.");
  const image = `${EXPECTED_ORIGIN}/social/${card.image}.jpg`;
  const metadata = new Map([
    ["name:robots", "noindex, follow"],
    ["name:description", NOT_FOUND_DESCRIPTION],
    ["property:og:title", NOT_FOUND_TITLE],
    ["property:og:description", NOT_FOUND_DESCRIPTION],
    ["name:twitter:title", NOT_FOUND_TITLE],
    ["name:twitter:description", NOT_FOUND_DESCRIPTION],
    ["property:og:type", "website"],
    ["property:og:image", image],
    ["property:og:image:width", "1200"],
    ["property:og:image:height", "630"],
    ["property:og:image:alt", card.alt],
    ["property:og:image:type", "image/jpeg"],
    ["name:twitter:card", "summary_large_image"],
    ["name:twitter:image", image],
    ["name:twitter:image:alt", card.alt],
  ]);
  const seen = new Set();
  let normalized = stripVinextRuntime(html)
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head => head.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, ""))
    .replace(/<link\b[^>]*>/gi, (tag) =>
      attribute(tag, "rel")?.toLowerCase() === "canonical" ? "" : tag,
    )
    .replace(/<meta\b[^>]*>/gi, (tag) => {
      const name = attribute(tag, "name")?.toLowerCase();
      const property = attribute(tag, "property")?.toLowerCase();

      if (property === "og:url") {
        return "";
      }

      const key = name ? `name:${name}` : property ? `property:${property}` : null;
      const content = key ? metadata.get(key) : null;
      if (!key || content === undefined) {
        return tag;
      }
      if (seen.has(key)) {
        return "";
      }

      seen.add(key);
      const [attributeName, attributeValue] = metadataIdentity(key);
      return `<meta ${attributeName}="${attributeValue}" content="${escapeHtmlAttribute(content)}"/>`;
    });

  const missingMetadata = [...metadata.entries()]
    .filter(([key]) => !seen.has(key))
    .map(([key, content]) => {
      const [attributeName, attributeValue] = metadataIdentity(key);
      return `<meta ${attributeName}="${attributeValue}" content="${escapeHtmlAttribute(content)}"/>`;
    })
    .join("");

  // Recovery links are literal in the serialized fallback to avoid preloading
  // them on healthy routes. The standalone 404 can discover them in its head.
  let recoveryStyles = "";
  normalized = normalized.replace(/<div\b[^>]*data-recovery-styles="true"[^>]*>([\s\S]*?)<\/div>/i, (_, links) => {
    recoveryStyles = links;
    return "";
  });
  const recoveryLinks = htmlTags(recoveryStyles, "link");
  const recoverySheets = [...sharedStylesheets, "route-press.css"];
  invariant(recoveryLinks.length === recoverySheets.length && recoveryLinks.every((tag, index) => (
    attribute(tag, "rel") === "stylesheet" && attribute(tag, "href")?.split("?")[0] === `/${recoverySheets[index]}`
  )), "Recovery styles are missing or out of order.");

  return normalized.replace(
    /<\/head>/i,
    `${missingMetadata}<title>${NOT_FOUND_TITLE}</title>${recoveryStyles}</head>`,
  );
}

function hasTag(html, name, attributes) {
  return htmlTags(html, name).some((tag) =>
    Object.entries(attributes).every(
      ([key, value]) => attribute(tag, key) === value,
    ),
  );
}

function validateIndexHtml(html) {
  invariant(
    /<!doctype html>/i.test(html),
    "The root export is not a complete HTML document.",
  );
  invariant(
    /self\.__VINEXT_RSC_DONE__\s*=\s*true/.test(html),
    "The Vinext RSC stream did not finish before export.",
  );
  invariant(
    /import\(["']\/assets\/index-[A-Za-z0-9_-]+\.js["']\)/.test(html),
    "The browser hydration entry is missing from the root document.",
  );
  invariant(
    hasTag(html, "link", {
      rel: "canonical",
      href: `${EXPECTED_ORIGIN}/`,
    }),
    "The canonical URL does not point to the production origin.",
  );
  invariant(
    hasTag(html, "meta", {
      property: "og:url",
      content: EXPECTED_ORIGIN,
    }) ||
      hasTag(html, "meta", {
        property: "og:url",
        content: `${EXPECTED_ORIGIN}/`,
      }),
    "The Open Graph URL does not point to the production origin.",
  );
  invariant(
    hasTag(html, "meta", {
      property: "og:image",
      content: `${EXPECTED_ORIGIN}/social/portfolio.jpg`,
    }),
    "The Open Graph image is missing or has the wrong origin.",
  );
  invariant(
    hasTag(html, "meta", {
      name: "twitter:image",
      content: `${EXPECTED_ORIGIN}/social/portfolio.jpg`,
    }),
    "The Twitter image is missing or has the wrong origin.",
  );
  invariant(
    hasTag(html, "meta", {
      "http-equiv": "Content-Security-Policy",
      content: CONTENT_SECURITY_POLICY,
    }),
    "The static document is missing its fallback content security policy.",
  );
  invariant(!/localhost|127\.0\.0\.1/i.test(html), "Local URLs leaked into HTML.");
  invariant(
    !/\/_vinext\/image\b/.test(html),
    "The export depends on the Worker image optimizer.",
  );
}

function validateRouteHtml(html, pathname, declaredCanonicalPath) {
  const canonicalPath =
    declaredCanonicalPath ?? (pathname === "/" ? "/" : `${pathname}/`);
  invariant(
    /<!doctype html>/i.test(html),
    `${pathname} is not a complete HTML document.`,
  );
  invariant(
    /self\.__VINEXT_RSC_DONE__\s*=\s*true/.test(html),
    `${pathname} did not finish its Vinext RSC stream.`,
  );
  invariant(
    hasTag(html, "link", {
      rel: "canonical",
      href: new URL(canonicalPath, EXPECTED_ORIGIN).toString(),
    }),
    `${pathname} is missing its production canonical URL.`,
  );
  invariant(!/localhost|127\.0\.0\.1/i.test(html), `${pathname} contains a local URL.`);
  invariant(
    !/\/_vinext\/image\b/.test(html),
    `${pathname} depends on the Worker image optimizer.`,
  );
  validateSocialMetadata(html, pathname);
}

function validateSocialMetadata(html, pathname) {
  const path = pathname === "/" || pathname === "/404.html" ? pathname : pathname.replace(/\/$/, "") + "/";
  const entry = socialPages.find(page => page.path === path);
  const card = entry?.alias ? socialPages.find(page => page.path === entry.alias) : entry;
  invariant(card?.image && card.title && card.alt, `${path} is missing its social catalog entry.`);
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? "";
  const expected = {
    "property:og:title": card.title,
    "property:og:image": `${EXPECTED_ORIGIN}/social/${card.image}.jpg`,
    "property:og:image:width": "1200", "property:og:image:height": "630",
    "property:og:image:alt": card.alt, "property:og:image:type": "image/jpeg",
    "name:twitter:card": "summary_large_image", "name:twitter:title": card.title,
    "name:twitter:image": `${EXPECTED_ORIGIN}/social/${card.image}.jpg`, "name:twitter:image:alt": card.alt,
  };
  if (path !== "/404.html") expected["property:og:url"] = new URL(card.path, EXPECTED_ORIGIN).toString();
  for (const [key, content] of Object.entries(expected)) {
    const [attributeName, attributeValue] = metadataIdentity(key);
    const tags = htmlTags(head, "meta").filter(tag => attribute(tag, attributeName) === attributeValue);
    invariant(tags.length === 1 && decodeReference(attribute(tags[0], "content") ?? "") === content, `${path}: incorrect or duplicate ${key}`);
  }
  for (const [attributeName, attributeValue] of [["name", "description"], ["property", "og:description"], ["name", "twitter:description"]]) {
    const tags = htmlTags(head, "meta").filter(tag => attribute(tag, attributeName) === attributeValue);
    invariant(tags.length === 1 && (attribute(tags[0], "content")?.length ?? 0) > 40, `${path}: missing or duplicate ${attributeValue}`);
  }
}

function decodeReference(value) {
  return value.replaceAll("&amp;", "&").trim();
}

function localArtifactPath(reference, baseFile = "index.html") {
  const decoded = decodeReference(reference);
  if (
    !decoded ||
    decoded.startsWith("#") ||
    /^(?:data|blob|mailto|tel|javascript):/i.test(decoded) ||
    decoded.startsWith("//")
  ) {
    return null;
  }

  let pathname;
  if (/^https?:/i.test(decoded)) {
    const absolute = new URL(decoded);
    if (absolute.origin !== EXPECTED_ORIGIN) {
      return null;
    }
    pathname = absolute.pathname;
  } else if (decoded.startsWith("/")) {
    pathname = new URL(decoded, EXPECTED_ORIGIN).pathname;
  } else {
    const baseDirectory = posix.dirname(baseFile);
    pathname = posix.join("/", baseDirectory, decoded.split(/[?#]/, 1)[0]);
  }

  const normalized = posix.normalize(decodeURIComponent(pathname));
  invariant(
    normalized.startsWith("/") && !normalized.startsWith("/../"),
    `Asset reference escapes the public artifact: ${reference}`,
  );

  if (normalized === "/") {
    return null;
  }

  return normalized.endsWith("/")
    ? `${normalized.slice(1)}index.html`
    : normalized.slice(1);
}

function htmlReferences(html) {
  const references = [];
  const attributePattern = /\b(?:href|src|data-src)=["']([^"']+)["']/gi;
  const sourceSetPattern = /\b(?:srcset|imagesrcset)=["']([^"']+)["']/gi;

  for (const match of html.matchAll(attributePattern)) {
    references.push(match[1]);
  }
  for (const match of html.matchAll(sourceSetPattern)) {
    for (const candidate of match[1].split(",")) {
      const reference = candidate.trim().split(/\s+/, 1)[0];
      if (reference) {
        references.push(reference);
      }
    }
  }

  return references;
}

async function collectFiles(directory, extension = null) {
  const files = [];

  async function visit(current) {
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const path = resolve(current, entry.name);
      if (entry.isDirectory()) {
        await visit(path);
      } else if (!extension || entry.name.endsWith(extension)) {
        files.push(path);
      }
    }
  }

  await visit(directory);
  return files;
}

async function assertArtifactReference(reference, baseFile) {
  const path = localArtifactPath(reference, baseFile);
  if (!path) {
    return;
  }

  try {
    await access(resolve(outputDirectory, path));
  } catch {
    throw new Error(`${baseFile} references a missing asset: ${reference}`);
  }
}

async function validateArtifactReferences(documents) {
  for (const document of documents) {
    for (const reference of htmlReferences(document.html)) {
      await assertArtifactReference(reference, document.output);
    }
  }

  for (const stylesheet of await collectFiles(outputDirectory, ".css")) {
    const relativeStylesheet = relative(outputDirectory, stylesheet).split(sep).join("/");
    const source = await readFile(stylesheet, "utf8");
    for (const match of source.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi)) {
      await assertArtifactReference(match[2], relativeStylesheet);
    }
  }
}

async function validateArtifactSurface() {
  const forbidden = [
    resolve(outputDirectory, "server"),
    resolve(outputDirectory, ".vite"),
    resolve(outputDirectory, "_headers"),
    resolve(outputDirectory, ".assetsignore"),
    resolve(outputDirectory, "og-v2.png"),
    resolve(outputDirectory, "portfolio.css"),
    resolve(outputDirectory, "logos/normalized"),
  ];

  for (const path of forbidden) {
    try {
      await access(path);
      throw new Error(
        `The public artifact contains build-only content: ${relative(projectRoot, path)}`,
      );
    } catch (error) {
      if (error?.code !== "ENOENT") {
        throw error;
      }
    }
  }
}

async function exportArtifact() {
  await cp(clientDirectory, outputDirectory, {
    recursive: true,
    filter: shouldCopyClientAsset,
  });
  await compactExportedStylesheets(outputDirectory);
  const explorer = await build({
    absWorkingDir: projectRoot,
    entryPoints: ["app/components/model-explorer-entry.tsx"],
    bundle: true, write: false, format: "iife", platform: "browser",
    jsx: "automatic", target: ["es2020"], minify: true, legalComments: "eof",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  const [explorerScript] = explorer.outputFiles;
  invariant(explorer.outputFiles.length === 1 && explorerScript.contents.length <= 260_000,
    "The model explorer must ship as one isolated script under 260 KB.");
  await writeFile(resolve(outputDirectory, "model-explorer.js"), explorerScript.contents);

  const analytics = await readAnalyticsConfig(projectRoot);
  if (analytics) {
    assertPolicyAllowsAnalytics(CONTENT_SECURITY_POLICY, analytics);
    const scripts = await buildAnalyticsScripts({ projectRoot, config: analytics, siteOrigin: EXPECTED_ORIGIN });
    await Promise.all(scripts.map(([name, contents]) => writeFile(resolve(outputDirectory, name), contents)));
  }

  const workerUrl = pathToFileURL(serverEntry);
  workerUrl.searchParams.set("github-pages-export", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  const [routeHtml, notFoundHtml] = await Promise.all([
    Promise.all(
      routeManifest.map(async (route) => ({
        ...route,
        html: await render(worker, route.pathname, 200),
      })),
    ),
    render(worker, "/__github-pages_not_found__", 404),
  ]);

  const indexHtml = routeHtml.find((route) => route.pathname === "/")?.html;
  invariant(indexHtml, "The root route did not render.");

  validateIndexHtml(indexHtml);
  for (const route of routeHtml) {
    validateRouteHtml(route.html, route.pathname, route.canonicalPath);
  }
  invariant(
    hasTag(notFoundHtml, "div", { class: "not-found__shell" }),
    "The 404 export does not contain the semantic recovery shell.",
  );
  invariant(
    hasTag(notFoundHtml, "a", {
      class: "not-found__route",
      href: "/",
    }),
    "The 404 recovery link must force a full document navigation.",
  );

  const pinRuntimeAssets = createRuntimeAssetPinner(outputDirectory);
  const exportedRouteHtml = await Promise.all(routeHtml.map(async (route) => {
    let html = stripVinextRuntime(route.html);
    if (route.modelExplorer) {
      invariant(htmlTags(html, "div").filter(tag => /\bdata-model-explorer-root\b/.test(tag)).length === 1,
        "The model explorer requires exactly one server-rendered mount.");
      invariant(html.includes("</body>"), "The model explorer has no document body.");
      html = html.replace("</body>", '<script data-static-runtime="model-explorer" src="/model-explorer.js" defer></script></body>');
    }
    const page = htmlToMarkdown(html, { origin: EXPECTED_ORIGIN, author: SITE_AUTHOR });
    html = addMarkdownAlternate(html, markdownHref(route.output));
    if (analytics) html = injectAnalytics(html);
    return { ...route, html: await pinRuntimeAssets(html), page };
  }));
  const notFoundDocument = normalizeNotFoundMetadata(notFoundHtml);
  const exportedNotFoundHtml = await pinRuntimeAssets(
    analytics ? injectAnalytics(notFoundDocument) : notFoundDocument,
  );
  validateSocialMetadata(exportedNotFoundHtml, "/404.html");
  invariant(
    htmlTags(exportedNotFoundHtml, "title").length === 1 &&
      exportedNotFoundHtml.includes(`<title>${NOT_FOUND_TITLE}</title>`),
    "The static 404 document must have one exact title.",
  );
  invariant(
    hasTag(exportedNotFoundHtml, "meta", {
      name: "robots",
      content: "noindex, follow",
    }),
    "The static 404 document must remain excluded from search results.",
  );
  invariant(
    !htmlTags(exportedNotFoundHtml, "link").some(
      (tag) => attribute(tag, "rel")?.toLowerCase() === "canonical",
    ),
    "The static 404 document must not claim another page as canonical.",
  );
  const exportedIndexHtml = exportedRouteHtml.find(
    (route) => route.pathname === "/",
  )?.html;
  invariant(exportedIndexHtml, "The static root route did not render.");

  await Promise.all([
    ...exportedRouteHtml.map(async (route) => {
      const target = resolve(outputDirectory, route.output);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, route.html, "utf8");
      await writeFile(resolve(outputDirectory, markdownOutput(route.output)), route.page.markdown, "utf8");
    }),
    writeFile(resolve(outputDirectory, "404.html"), exportedNotFoundHtml, "utf8"),
    writeFile(
      resolve(outputDirectory, "llms-full.txt"),
      llmsFull(exportedRouteHtml.filter((route) => !route.canonicalPath).map((route) => route.page), {
        siteName: SITE_NAME,
        origin: EXPECTED_ORIGIN,
      }),
      "utf8",
    ),
  ]);

  await validateArtifactSurface();
  await validateArtifactReferences([
    ...exportedRouteHtml,
    {
      pathname: "/404.html",
      output: "404.html",
      html: exportedNotFoundHtml,
    },
  ]);
  await assertRegularTree(outputDirectory, "GitHub Pages artifact");

  const modelsHtml = exportedRouteHtml.find((route) => route.pathname === "/models")?.html;
  const frameworkHtml = routeHtml.find((route) => route.modelExplorer)?.html;
  invariant(frameworkHtml, "The same-build framework render is missing.");
  const privateEvidence = resolve(projectRoot, "build/local-preview");
  await mkdir(privateEvidence, { recursive: true });
  await writeFile(resolve(privateEvidence, "models-vinext.html"), frameworkHtml, "utf8");
  invariant(
    modelsHtml?.includes(`data-attribution-generation="${attributionTransport.canonicalSha256}"`),
    "Rendered model summary and attribution archive use different generations.",
  );
  await validateAttributionTransportFiles({
    seed: attributionTransport,
    archiveDirectory: resolve(outputDirectory, "attribution"),
    attributionBytes: await readFile(resolve(projectRoot, "app/data/agent-attribution.json")),
    basisBytes: await readFile(resolve(projectRoot, "app/data/agent-attribution-basis.json")),
  });
  const exportedAttributionFiles = await readdir(resolve(outputDirectory, "attribution"));
  invariant(
    exportedAttributionFiles.length === attributionArchiveFiles.size &&
      exportedAttributionFiles.every((name) => attributionArchiveFiles.has(name)),
    "Exported attribution archive contains unexpected files.",
  );

  const files = await collectFiles(outputDirectory);
  return {
        origin: EXPECTED_ORIGIN,
        output: relative(projectRoot, acceptedOutputDirectory),
        routes: routeHtml.length,
        files: files.length,
        staticRoutes: exportedRouteHtml.length,
        isolatedInteractiveRoutes: exportedRouteHtml.filter((route) => route.modelExplorer).length,
        markdownPages: exportedRouteHtml.length,
        analytics: Boolean(analytics),
        indexBytes: Buffer.byteLength(exportedIndexHtml),
        notFoundBytes: Buffer.byteLength(exportedNotFoundHtml),
      };
}

async function main() {
  validateOrigin();
  validateOutputTarget();
  await Promise.all([access(serverEntry), access(clientDirectory)]);
  await assertRegularTree(clientDirectory, "Vinext client output");
  const result = await stageAndPromoteDirectory(acceptedOutputDirectory, async (staging) => {
    outputDirectory = staging;
    return exportArtifact();
  });
  outputDirectory = acceptedOutputDirectory;
  process.stdout.write(JSON.stringify({ ...result.value, previousArtifact: result.previous }, null, 2) + "\n");
}

await main();
