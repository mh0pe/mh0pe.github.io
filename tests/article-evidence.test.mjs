import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { tsImport } from "tsx/esm/api";
import { cleanMarkdownProse, htmlToMarkdown } from "../tools/export-markdown.mjs";

const { articleSectionContent, articleBlockSources } = await tsImport(new URL("../app/data/article-content.ts", import.meta.url).href, import.meta.url);
const { ArticleEvidence } = await tsImport(new URL("../app/components/blog/ArticleEvidence.tsx", import.meta.url).href, import.meta.url);
const { feedContent } = await tsImport(new URL("../tools/build-feed.mjs", import.meta.url).href, import.meta.url);

const sources = [{ id: "fixture-source", label: "Fixture source", href: "https://example.com/review/42" }];
const code = 'const pairs = [\n  ["a\'s",  "b"],  \n\n\n  ["<tag>", "&value"]\n];\n';
const output = "case       result\nalpha      passed  \n\n\nbeta       skipped\n";
const blocks = [
  { id: "fixture-code", kind: "code", title: "Code example", language: "typescript", code, caption: "Spacing belongs to this example.", provenance: "source-excerpt", sourceIds: ["fixture-source"], afterParagraph: 0 },
  { id: "fixture-output", kind: "output", title: "Result example", language: "text", text: output, caption: "The result retains its columns and empty lines.", provenance: "recorded-output", sourceIds: ["fixture-source"], afterParagraph: 0 },
  { id: "fixture-records", kind: "table", title: "Static scan records", columns: ["Field", "Complete run", "Incomplete run"], rows: [["Findings", "0", "0"], ["Scanners completed", "7 of 7", "3 of 7"], ["Scan state", "Complete", "Incomplete"]], caption: "A zero count does not establish scan coverage.", provenance: "illustrative", sourceIds: ["fixture-source"] },
];
const section = { id: "fixture-section", title: "Inspect the evidence", paragraphs: ["Before the examples.", "After the examples."], blocks };
const article = {
  slug: "evidence-fixture", title: "Portable evidence", overview: "Evidence travels with the argument.",
  intro: ["A fixture introduction."], sections: [section], implementationNotes: [],
  takeaway: "Inspect the whole record.", sources,
};
const renderBlock = block => renderToStaticMarkup(createElement(ArticleEvidence, { block, sources }));
const escapeText = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");
const asPage = content => `<html><head><title>Portable evidence</title></head><body><main>${content}</main></body></html>`;
const markdown = content => htmlToMarkdown(asPage(content), { origin: "https://example.com", author: "Fixture author" }).body;

test("paragraph placement preserves original story indices and declared block order", () => {
  const content = articleSectionContent(section);
  assert.deepEqual(content.map(item => item.kind === "paragraph" ? item.paragraph : item.block.id), [
    "Before the examples.", "fixture-code", "fixture-output", "After the examples.", "fixture-records",
  ]);
  assert.deepEqual(content.filter(item => item.kind === "paragraph").map(item => item.paragraphIndex), [0, 1]);
  assert.deepEqual(articleSectionContent({ paragraphs: [], blocks: [blocks[2]] }), [{ kind: "block", block: blocks[2] }]);
});

test("misplaced evidence, malformed tables and missing citations fail visibly", () => {
  assert.throws(() => articleSectionContent({ ...section, blocks: [{ ...blocks[0], afterParagraph: 2 }] }), /missing paragraph/);
  assert.throws(() => articleSectionContent({ ...section, blocks: [blocks[0], blocks[0]] }), /unique, stable ID/);
  assert.throws(() => articleSectionContent({ ...section, blocks: [{ ...blocks[2], rows: [["Only one cell"]] }] }), /one cell per table column/);
  assert.throws(() => articleBlockSources({ ...blocks[0], sourceIds: ["missing"] }, sources), /unknown source/);
});

test("static code and output are selectable text with exact content and visible provenance", () => {
  for (const [block, text, label] of [[blocks[0], code, "Source excerpt"], [blocks[1], output, "Recorded output"]]) {
    const html = renderBlock(block);
    assert.ok(html.includes(`<code class="language-${block.language}">${escapeText(text)}</code>`));
    assert.ok(html.includes(block.title));
    assert.ok(html.includes(block.caption));
    assert.ok(html.includes(label));
    assert.ok(html.includes(`href="${sources[0].href}"`));
    assert.match(html, /<pre tabindex="0" aria-labelledby="[^"]+" aria-describedby="[^"]+">/);
    assert.doesNotMatch(html, /<canvas|<svg|<details|<script/);
  }
});

test("static records expose column and row headers plus a table caption", () => {
  const html = renderBlock(blocks[2]);
  assert.match(html, /<caption class="visually-hidden">Static scan records<\/caption>/);
  assert.match(html, /<th scope="col">Complete run<\/th>/);
  assert.match(html, /<th scope="row">Scanners completed<\/th><td>7 of 7<\/td><td>3 of 7<\/td>/);
  assert.match(html, /Illustrative example/);
  assert.ok(html.includes(blocks[2].caption));
  assert.doesNotMatch(html, /<details|<canvas|<script/);
});

test("the feed carries the same ordered blocks, code, records and citation labels", () => {
  const html = feedContent(article);
  const ordered = ["Before the examples.", 'id="evidence-fixture-code"', 'id="evidence-fixture-output"', "After the examples.", 'id="evidence-fixture-records"'];
  const positions = ordered.map(text => html.indexOf(text));
  assert.ok(positions.every(position => position >= 0));
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  for (const block of blocks) assert.ok(html.includes(renderBlock(block)), block.id);
});

test("Markdown retains exact code and output whitespace along with static table records", () => {
  const body = markdown(feedContent(article));
  assert.ok(body.includes(`\`\`\`typescript\n${code}\`\`\``), body);
  assert.ok(body.includes(`\`\`\`text\n${output}\`\`\``), body);
  assert.match(body, /\| Field \| Complete run \| Incomplete run \|/);
  assert.match(body, /\| Scanners completed \| 7 of 7 \| 3 of 7 \|/);
  for (const block of blocks) {
    assert.ok(body.includes(block.title));
    assert.ok(body.includes(block.caption));
  }
  assert.match(body, /Source excerpt/);
  assert.match(body, /Recorded output/);
  assert.match(body, /Illustrative example/);
  assert.match(body, /\[Fixture source\]\(https:\/\/example\.com\/review\/42\)/);
});

test("Markdown prose cleanup respects long and tilde fences containing shorter markers", () => {
  const nested = "````markdown\n```text\na  b  \n\n\n```\n````";
  const tilde = "~~~text\na    b\n\n\nc\n~~~";
  const cleaned = cleanMarkdownProse(`Words   separated.  \n\n\n\n${nested}\n\n\n${tilde}\n\nEnd   here.  `);
  assert.equal(cleaned, `Words separated.\n\n${nested}\n\n${tilde}\n\nEnd here.`);
});
