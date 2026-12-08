// Pure helpers for the static analytics runtime. They take plain values, not
// DOM nodes, so tests can check the event vocabulary without a browser.

export type PageType = "home" | "article" | "case_study" | "collection" | "page" | "not_found";

export interface PageContext {
  readonly page_type: PageType;
  readonly site_section: string;
  readonly content_slug: string | null;
}

const collections = new Set([
  "about",
  "blog",
  "capabilities",
  "career",
  "credentials",
  "decisions",
  "evidence",
  "method",
  "models",
  "proof",
  "work",
]);

/** Describes the page every event came from, using the site's route layout. */
export function pageContext(pathname: string, notFound = false): PageContext {
  if (notFound) return { page_type: "not_found", site_section: "not_found", content_slug: null };
  const segments = pathname.split("/").filter(Boolean);
  const [section, ...rest] = segments;
  if (!section) return { page_type: "home", site_section: "home", content_slug: null };
  if (rest.length > 0 && section === "blog") {
    return { page_type: "article", site_section: section, content_slug: rest.join("/") };
  }
  if (rest.length > 0 && section === "work") {
    return { page_type: "case_study", site_section: section, content_slug: rest.join("/") };
  }
  if (rest.length === 0 && collections.has(section)) {
    return { page_type: "collection", site_section: section, content_slug: null };
  }
  return { page_type: "page", site_section: section, content_slug: rest.length ? rest.join("/") : null };
}

const destinations: readonly (readonly [RegExp, string])[] = [
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, "linkedin"],
  [/(^|\.)(github\.com|githubusercontent\.com)$/, "github"],
  [/\.github\.io$/, "github_pages"],
  [/(^|\.)credly\.com$/, "credly"],
  [/(^|\.)codementor\.io$/, "codementor"],
  [/(^|\.)dev\.to$/, "dev"],
  [/(^|\.)hashnode\.(com|dev)$/, "hashnode"],
  [/(^|\.)hackernoon\.com$/, "hackernoon"],
  [/(^|\.)daily\.dev$/, "daily_dev"],
  [/(^|\.)ycombinator\.com$/, "hacker_news"],
  [/(^|\.)(amazon\.com|amazonaws\.com|aws\.dev)$/, "aws"],
  [/(^|\.)(npmjs\.com|pypi\.org|crates\.io)$/, "package_registry"],
];

/** Groups an outbound host into the destinations worth comparing in PostHog. */
export function linkDestination(hostname: string): string {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  for (const [pattern, name] of destinations) {
    if (pattern.test(host)) return name;
  }
  return "other";
}

/** Names what an outbound link points at, for the destinations that have a shape. */
export function linkKind(href: string): string | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const destination = linkDestination(url.hostname);
  const parts = url.pathname.split("/").filter(Boolean);
  if (destination === "linkedin") {
    if (parts[0] === "in") return "profile";
    if (parts[0] === "pulse") return "article";
    if (parts[0] === "posts" || (parts[0] === "feed" && parts[1] === "update")) return "post";
    if (parts[0] === "company") return "company";
    return null;
  }
  if (destination === "github" && url.hostname.toLowerCase() === "github.com") {
    if (parts.length === 1) return "profile";
    if (parts.length === 2) return "repository";
    const kinds: Record<string, string> = {
      commit: "commit",
      commits: "commit",
      issues: "issue",
      pull: "pull_request",
      releases: "release",
      blob: "source",
      tree: "source",
    };
    return kinds[parts[2] ?? ""] ?? "repository";
  }
  return null;
}

/** Collapses whitespace and bounds the length of text recorded with an event. */
export function eventText(value: string | null | undefined, limit = 120): string | null {
  const normalized = (value ?? "").replace(/\s+/g, " ").trim();
  return normalized ? normalized.slice(0, limit) : null;
}

/**
 * Sets the layout arm on a captured event. The page assigns the arm, but the
 * SDK also asks PostHog's flag service about the same key and writes that
 * answer into the event. The page's arm replaces it, and a visitor who is not
 * in the test (arm is null) carries none.
 */
export function withPageArm(
  properties: Record<string, unknown>,
  flag: string,
  arm: string | null,
): Record<string, unknown> {
  const key = `$feature/${flag}`;
  const next = { ...properties };
  if (arm) next[key] = arm;
  else delete next[key];
  return next;
}
