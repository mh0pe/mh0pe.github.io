import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { tsImport } from "tsx/esm/api";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const root = new URL("../", import.meta.url);
const load = path => tsImport(new URL(path, root).href, import.meta.url);
const { turboLeanReceipt, turboLeanEssayPath } = await load("app/data/turbolean-evidence.ts");
const { StoryScene } = await load("app/components/blog/motion/StoryScene.tsx");

test("the pinned TurboLean receipt accounts for every measured declaration", () => {
  assert.deepEqual(turboLeanReceipt.rows.map(r => [r.proved, r.loweredUnproved, r.rejected, r.total]), [
    [880, 0, 22, 902], [48, 65, 1692, 1805], [53, 1066, 9539, 10658],
  ]);
  for (const row of turboLeanReceipt.rows) {
    assert.equal(row.proved + row.loweredUnproved + row.rejected, row.total, row.id);
  }
});

test("the final scene does not exaggerate small proof slices", () => {
  const svg = renderToStaticMarkup(React.createElement(StoryScene, {
    story: "where-the-proof-stops", frame: 900, id: "proof-test",
  }));
  for (const row of turboLeanReceipt.rows) {
    const start = svg.indexOf(`data-turbo-corpus="${row.id}"`);
    assert.ok(start >= 0, row.id);
    const widths = [...svg.slice(start).matchAll(/data-turbo-category="([^"]+)"[^>]*width="([^"]+)"/g)]
      .slice(0, 3).map(([, name, width]) => [name, Number(width)]);
    assert.deepEqual(widths.map(([name]) => name), ["proved", "translated-without-proof", "rejected"]);
    for (const [i, n] of [row.proved, row.loweredUnproved, row.rejected].entries()) {
      assert.ok(Math.abs(widths[i][1] / 1084 - n / row.total) < 1e-12, row.id + " " + widths[i][0]);
    }
  }
});

test("the published reading path carries direct proof sources and still diagrams", async () => {
  const html = await readFile(new URL(`pages-dist${turboLeanEssayPath}index.html`, root), "utf8");
  for (const boundary of ["single-lowering", "local-call-conditions", "modeled-only", "measured-receipt"]) {
    assert.ok(html.includes(`data-proof-boundary="${boundary}"`), boundary);
  }
  assert.equal((html.match(/>Diagram key<\/summary>/g) ?? []).length, 4);
  assert.ok(html.includes(`href="https://github.com/awsmadi/turbo-lean/commit/${turboLeanReceipt.receiptCommit}"`));
  assert.match(html, /\/lean\/LeanNative\/Proofs\/LowerCalls\.lean#L1405-L1425/);
  assert.match(html, /pull\/493#issuecomment-7236488984/);
});
