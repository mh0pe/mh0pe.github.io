import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import selectorParser from "postcss-selector-parser";
import { compactStylesheet, sharedStylesheets } from "./export-stylesheets.mjs";

// Whole component families, not first-viewport coverage. Stateful variants stay
// included even when a filter, disclosure or motion control has not opened yet.
const sharedFamilies = [
  "hope-brand", "hope-button", "hope-text-link", "shell", "visually-hidden", "skip-link", "anchor-alias",
  "site-", "primary-nav", "mobile-nav", "theme-", "section", "route-", "press-",
  "button-row", "text-action", "micro-label", "is-", "has-", "js-",
];
export const routeFamilies = {
  home: [...sharedFamilies, "ash-", "landing-", "opening-proof", "architecture-", "atlas-mark", "contribution-scene", "lineage-", "source-", "article-art"],
  models: [...sharedFamilies, "proof-models", "model-reading-cue", "attribution-"],
  method: [...sharedFamilies, "philosophy-", "method-", "motion-film"],
  blog: [...sharedFamilies, "ash-", "edition-", "journal", "article-", "story-reading-cue"],
  credentials: [...sharedFamilies, "credential-"],
  work: [...sharedFamilies, "button", "work-", "contribution-scene", "lineage-", "source-", "status-stamp"],
  "case-study": [...sharedFamilies, "ash-", "case-", "work-notes", "atlas-mark", "contribution-scene", "claim-ledger", "lineage-", "source-", "status-stamp"],
  proof: [...sharedFamilies, "proof-", "source-", "vocabulary-"],
  about: [...sharedFamilies, "about-", "experience-first-scope", "career-ledger", "case-close__grid", "source-"],
  capabilities: [...sharedFamilies, "capability-", "atlas-", "source-"],
  decisions: [...sharedFamilies, "decision-pages", "source-"],
};

export function includesRouteClass(route, className) {
  if (!routeFamilies[route]) throw new Error(`Unknown stylesheet route: ${route}`);
  return routeFamilies[route].some((family) => className.startsWith(family));
}

export function includesRouteSelector(route, selector) {
  try {
    const parsed = selectorParser().astSync(selector);
    // Only exclude positive requirements. A :where/:is alternative containing
    // any possible branch keeps the original whole rule. Negations, relational
    // queries, unknown syntax, cascade layers and ordering are untouched.
    const impossible = branch => branch.nodes.some(node =>
      (node.type === "class" && !includesRouteClass(route, node.value))
      || (node.type === "pseudo" && [":is",":where"].includes(node.value)
        && node.nodes?.length && node.nodes.every(impossible)));
    return parsed.nodes.some(branch => !impossible(branch));
  } catch {
    // Future syntax must cost extra bytes, never silently lose its styling.
    return true;
  }
}

export function routeStylesheet(source, route, filename) {
  if (!routeFamilies[route]) throw new Error(`Unknown stylesheet route: ${route}`);
  const root = postcss.parse(source, { from: filename });
  root.walkRules((rule) => {
    let ancestor = rule.parent;
    while (ancestor) {
      if (ancestor.type === "atrule" && /keyframes$/i.test(ancestor.name)) return;
      ancestor = ancestor.parent;
    }
    // An explicit different page in a selector cannot match this page. Never
    // rewrite negations or complex alternatives containing a data-route test.
    const choices = rule.selectors.filter(s => {
      const exact = /^[^:[]*\[data-route=["']([\w-]+)["']\]/.exec(s);
      return !exact || exact[1] === route;
    });
    if (!choices.length || !includesRouteSelector(route, choices.join(","))) { rule.remove(); return; }
    rule.selector = choices.join(",");
  });
  root.walkAtRules(/^(media|supports|container)$/, node => { if (!node.nodes?.length) node.remove(); });
  // Even empty cascade layers have meaning; only empty conditional groups go.
  return compactStylesheet(root.toString(), filename);
}

export async function buildRouteStyles(projectRoot) {
  const output = resolve(projectRoot, "public/route-styles");
  await mkdir(output, { recursive: true });
  const inputs = await Promise.all(sharedStylesheets.map(async (filename) => ({
    filename,
    source: await readFile(resolve(projectRoot, "public", filename), "utf8"),
  })));
  const versions = {};
  for (const route of Object.keys(routeFamilies)) {
    const css = inputs.map(({ source, filename }) => routeStylesheet(source, route, filename)).join("\n");
    await writeFile(resolve(output, `${route}.css`), css, "utf8");
    versions[route] = createHash("sha256").update(css).digest("hex");
    console.log(`Route stylesheet ${route}: ${Buffer.byteLength(css)} bytes`);
  }
  // Generated before SSR so HTML, Flight hints and hydrated props all identify
  // the same final bytes. Post-render HTML-only versioning cannot do this.
  const manifest = resolve(projectRoot, "app/data/route-style-versions.json");
  await mkdir(dirname(manifest), { recursive: true });
  await writeFile(manifest, `${JSON.stringify(versions, null, 2)}\n`);
  return versions;
}

const scriptPath = fileURLToPath(import.meta.url);
if (process.argv[1] && resolve(process.argv[1]) === scriptPath) {
  await buildRouteStyles(resolve(dirname(scriptPath), ".."));
}
