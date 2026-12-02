import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { tsImport } from "tsx/esm/api";

const root = new URL("../", import.meta.url);
const load = path => tsImport(new URL(path, root).href, import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");
const { ashEngineeringNotes, publicWorkbenchNotes } = await load("app/data/recent-public-notes.ts");
const { publicSources } = await load("app/data/portfolio-v2.ts");

test("recent notes are readable at static anchors with direct supporting evidence", async () => {
  const [home, writing, work, ash] = await Promise.all(["index.html", "blog/index.html", "work/index.html", "work/automated-security-helper/index.html"].map(path => read("pages-dist/" + path)));
  assert.match(home, /href="\/blog\/where-the-proof-stops\/"/);
  assert.match(home, /href="\/work\/automated-security-helper\/#recent-engineering"/);
  assert.match(writing, /href="\/blog\/where-the-proof-stops\/"/);
  assert.match(work, /href="\/blog\/where-the-proof-stops\/"/);
  for (const [html, notes] of [[ash, ashEngineeringNotes], [work, publicWorkbenchNotes]]) {
    for (const note of notes) {
      const start = html.indexOf('id="' + note.id + '"');
      assert.ok(start >= 0, note.id);
      const block = html.slice(start, html.indexOf("</article>", start));
      assert.ok(block.includes(note.title));
      for (const source of note.sourceIds) assert.ok(block.includes('href="' + publicSources[source].href + '"'), source);
    }
  }
});

test("the TurboLean snapshot makes its scope visible beside proof counts", async () => {
  const work = await read("pages-dist/work/index.html");
  assert.match(work, /880 proved out of 902 declarations/);
  assert.match(work, /53 proved out of 10,658 declarations/);
  assert.match(work, /not a speed measurement or a proof of the whole compiler/);
  assert.match(work, /Lean 4\.35\.0/);
  assert.match(work, /Available in my fork|available in my fork/);
});
