import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import postcss from "postcss";

const read = path => readFile(new URL("../" + path, import.meta.url));
const spans = value => value.split(",").map(token => {
  const match = /^U\+([0-9a-f]+)(?:-([0-9a-f]+))?$/i.exec(token.trim());
  return [parseInt(match[1], 16), parseInt(match[2] ?? match[1], 16)];
});

test("reading fonts keep all original characters addressable without fetching both files for common text", async () => {
  const css = postcss.parse(await read("public/portfolio-v3.css"));
  const faces = [];
  css.walkAtRules("font-face", rule => {
    const face = Object.fromEntries(rule.nodes.map(d => [d.prop, d.value]));
    if (face["font-family"] === '"Newsreader Hope"') faces.push(face);
  });
  for (const style of ["normal", "italic"]) {
    const styles = faces.filter(f => f["font-style"] === style);
    assert.equal(styles.length, 2);
    let total = 0;
    const ranges = [];
    for (const f of styles) {
      assert.equal(f["font-weight"], "200 800");
      assert.equal(f["font-display"], "swap");
      const path = f.src.match(/url\("\/(fonts\/[^"]+)"\)/)[1];
      const data = await read("public/" + path);
      assert.equal(data.subarray(0, 4).toString(), "wOF2");
      const intervals = spans(f["unicode-range"]);
      ranges.push(...intervals);
      if (path.includes("-reading")) {
        for (const glyph of "Hope & Madison’s work →") {
          assert.ok(intervals.some(([a,b]) => a <= glyph.codePointAt(0) && b >= glyph.codePointAt(0)), glyph);
        }
        total += data.byteLength;
      } else total -= data.byteLength;
    }
    assert.ok(total < -12000, "a meaningful transfer reduction even for the smaller face");
    // Complementary ranges avoid downloading a full face to seek an arrow
    // absent from the original; native system fallback still supplies it.
    let next = 0;
    for (const [first, last] of ranges.sort((a,b) => a[0]-b[0])) {
      assert.equal(first, next, "ranges neither overlap nor lose unusual characters");
      next = last + 1;
    }
    assert.equal(next, 0x110000);
  }
});
