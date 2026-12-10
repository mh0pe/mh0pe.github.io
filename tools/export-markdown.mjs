import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";

// Agents that cannot negotiate formats on a static host read the llms.txt
// convention instead: the page URL with index.html.md appended.
export function markdownOutput(htmlOutput) {
  return `${htmlOutput}.md`;
}

export function markdownHref(htmlOutput) {
  return `/${markdownOutput(htmlOutput)}`;
}

const namedEntities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decodeEntities(value) {
  return value.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (match, entity) => {
    if (entity[0] === "#") {
      const codePoint = entity[1].toLowerCase() === "x" ? Number.parseInt(entity.slice(2), 16) : Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : match;
    }
    return namedEntities[entity.toLowerCase()] ?? match;
  });
}

function metaContent(head, key, value) {
  for (const [tag] of head.matchAll(/<meta\b[^>]*>/gi)) {
    const name = tag.match(new RegExp(`\\b${key}="([^"]*)"`, "i"))?.[1];
    if (name?.toLowerCase() === value) return decodeEntities(tag.match(/\bcontent="([^"]*)"/i)?.[1] ?? "").trim();
  }
  return "";
}

function linkHref(head, rel) {
  for (const [tag] of head.matchAll(/<link\b[^>]*>/gi)) {
    if (tag.match(/\brel="([^"]*)"/i)?.[1].toLowerCase() === rel) return decodeEntities(tag.match(/\bhref="([^"]*)"/i)?.[1] ?? "");
  }
  return "";
}

function articleDates(html) {
  const found = {};
  const visit = (value) => {
    if (!value || typeof value !== "object" || found.published) return;
    if (Array.isArray(value)) return value.forEach(visit);
    // Only the page's own record: cited LinkedIn pieces (mentions) carry dates too.
    // Structured data stamps each day at noon UTC; the Markdown keeps the calendar day.
    if (typeof value.datePublished === "string" && /Article|Posting/.test(String(value["@type"])) && value.mainEntityOfPage) {
      found.published = value.datePublished.slice(0, 10);
      found.modified = typeof value.dateModified === "string" ? value.dateModified.slice(0, 10) : undefined;
      return;
    }
    Object.values(value).forEach(visit);
  };
  for (const [, json] of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      visit(JSON.parse(json));
    } catch {
      // Structured data is validated elsewhere; a page without it has no dates.
    }
  }
  return found;
}

function createConverter(origin) {
  const absolute = (reference) => {
    try {
      return new URL(decodeEntities(reference), origin + "/").toString();
    } catch {
      return reference;
    }
  };
  const service = new TurndownService({
    headingStyle: "atx",
    codeBlockStyle: "fenced",
    bulletListMarker: "-",
    emDelimiter: "*",
    strongDelimiter: "**",
  });
  service.use(gfm);
  service.remove([
    "script", "style", "noscript", "template", "svg", "button", "form", "input",
    "select", "textarea", "video", "audio", "canvas", "iframe", "nav", "dialog", "fieldset",
  ]);
  service.addRule("links", {
    filter: (node) => node.nodeName === "A" && Boolean(node.getAttribute("href")),
    replacement: (content, node) => {
      const text = content.trim();
      const href = node.getAttribute("href");
      if (!text) return "";
      if (href.startsWith("#")) return text;
      return `[${text}](${absolute(href)})`;
    },
  });
  service.addRule("images", {
    filter: "img",
    replacement: (_content, node) => {
      const alt = (node.getAttribute("alt") ?? "").trim();
      const src = node.getAttribute("src");
      return alt && src ? `![${alt.replace(/[[\]]/g, "")}](${absolute(src)})` : "";
    },
  });
  service.addRule("summary", {
    filter: "summary",
    replacement: (content) => (content.trim() ? `\n\n**${content.trim()}**\n\n` : ""),
  });
  service.addRule("term", {
    filter: "dt",
    replacement: (_content, node) => {
      // A term such as <span>Left receipt</span>Scan A reads as two labels.
      const parts = Array.from(node.childNodes, (child) => (child.textContent ?? "").replace(/\s+/g, " ").trim()).filter(Boolean);
      return parts.length ? `\n\n**${parts.join(": ")}**\n` : "";
    },
  });
  service.addRule("definition", {
    filter: "dd",
    replacement: (content) => (content.trim() ? `${content.trim()}\n\n` : ""),
  });
  // Added last so it wins over every other rule: hidden controls and
  // screen-reader-only suffixes are not part of the readable page.
  service.addRule("hidden", {
    filter: (node) =>
      node.nodeType === 1 &&
      (node.hasAttribute("hidden") ||
        node.getAttribute("aria-hidden") === "true" ||
        /(?:^|\s)(?:visually-hidden|sr-only|skip-link)(?:\s|$)/.test(node.getAttribute("class") ?? "")),
    replacement: () => "",
  });
  return service;
}

function yamlString(value) {
  return JSON.stringify(value);
}

// Normalize layout whitespace only outside fenced examples. The spaces and
// empty lines inside code and recorded output are part of the evidence.
export function cleanMarkdownProse(markdown) {
  const lines = markdown.split("\n");
  const protectedBlocks = [];
  const prose = [];
  let marker = "\u0000ARTICLE_FENCE_";
  while (markdown.includes(marker)) marker += "_";
  let fenced = null;
  let fence = null;
  const protectFence = () => {
    prose.push(`${marker}${protectedBlocks.length}\u0000`);
    protectedBlocks.push(fenced.join("\n"));
    fenced = null;
    fence = null;
  };
  for (const line of lines) {
    if (fenced) {
      fenced.push(line);
      const closing = line.match(/^ {0,3}(`{3,}|~{3,})[ \t]*$/);
      if (closing && closing[1][0] === fence[0] && closing[1].length >= fence.length) {
        protectFence();
      }
      continue;
    }
    const opening = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (opening && (opening[1][0] !== "`" || !opening[2].includes("`"))) {
      fence = opening[1];
      fenced = [line];
    } else {
      prose.push(line);
    }
  }
  if (fenced) protectFence();
  let cleaned = prose.join("\n")
    .replace(/(\*\*[^*\n]+\*\*)(?=[\p{L}\p{N}[])/gu, "$1 ")
    .replace(/(\S)[ \t]{2,}(?=\S)/g, "$1 ")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  protectedBlocks.forEach((block, index) => {
    cleaned = cleaned.replace(`${marker}${index}\u0000`, () => block);
  });
  return cleaned;
}

/** One page as Markdown with front matter that names its canonical HTML page. */
export function htmlToMarkdown(html, { origin, author }) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? "";
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  if (!main) throw new Error("A page without <main> cannot be published as Markdown.");

  const title = (
    metaContent(head, "property", "og:title") ||
    decodeEntities(head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim()
  ).replace(new RegExp(`\\s*\\|\\s*${author}$`), "");
  const description = metaContent(head, "name", "description");
  const url = linkHref(head, "canonical");
  const dates = articleDates(html);

  // Adjacent inline labels (<span>Code update</span><span>libstore: ...</span>)
  // are separated by layout, not text. Give them a space before converting.
  const spaced = main.replace(
    /(<\/(?:a|b|em|i|small|span|strong|time)>)(?=<(?:a|b|em|i|small|span|strong|time)\b)/gi,
    "$1 ",
  ).replace(/<\/small>(?=[^<\s])/gi, "</small>: ");
  const body = cleanMarkdownProse(createConverter(origin).turndown(spaced));

  const frontMatter = [
    "---",
    `title: ${yamlString(title)}`,
    description ? `description: ${yamlString(description)}` : null,
    url ? `url: ${url}` : null,
    `author: ${yamlString(author)}`,
    dates.published ? `published: ${dates.published}` : null,
    dates.modified ? `modified: ${dates.modified}` : null,
    "---",
  ].filter(Boolean);

  return { title, url, body, markdown: `${frontMatter.join("\n")}\n\n${body}\n` };
}

export function addMarkdownAlternate(html, href) {
  if (!html.includes("</head>")) throw new Error("The Markdown alternate needs a document head.");
  return html.replace(
    "</head>",
    `<link rel="alternate" type="text/markdown" href="${href}" title="Markdown version"/></head>`,
  );
}

/** All canonical pages in one Markdown file, for agents that read a site at once. */
export function llmsFull(pages, { siteName, origin }) {
  const sections = pages.map((page) => `Source: ${page.url}\n\n${page.body}`);
  return [
    `# ${siteName}`,
    "",
    `> Every page of ${origin}/ as Markdown. Each page is also published at its own URL with index.html.md appended.`,
    "",
    sections.join("\n\n---\n\n"),
    "",
  ].join("\n");
}
