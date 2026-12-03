import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { ExplainerHero } from "../app/components/blog/ExplainerHero.tsx";
import { motionStorySlugs } from "../app/data/article-motion.ts";
import { explainerHeroes } from "../app/data/explainer-heroes.ts";
import { pressRun } from "../app/data/wada-press.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
assert(process.argv[2], "Pass a destination directory outside the checkout");
const destination = resolve(process.argv[2]);
assert(relative(root, destination).startsWith(".." + sep), "Review outputs belong outside the checkout");
await mkdir(destination, { recursive: true });
const run = await mkdtemp(join(destination, "filmstrips-"));
const tmp = await mkdtemp(join(run, ".render-"));
const sha = data => createHash("sha256").update(data).digest("hex");
const changes = (a, b) => {
  assert.equal(a.length, b.length);
  let n = 0;
  for (let i = 0; i < a.length; i += 3) if (a[i] !== b[i] || a[i+1] !== b[i+1] || a[i+2] !== b[i+2]) n++;
  return n;
};
const escape = s => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const films = [];
const files = ["public/editorial-motion.css", "app/components/blog/ExplainerHero.tsx", "app/components/blog/ExplainerEvidenceDrawings.tsx",
  "app/components/blog/ExplainerModelDrawings.tsx", "app/components/blog/EditionPaper.tsx", "app/data/article-art.ts",
  "app/data/article-motion.ts", "app/data/wada-press.ts", "app/data/explainer-heroes.ts", "public/fonts/instrument-sans-variable.woff2",
  "remotion/explainer-proof.tsx", "tools/render-explainer-proof.mjs", "package-lock.json"];
const sourceHashes = () => Promise.all(files.map(async path => [path, sha(await readFile(join(root, path)))]));
const inputs = await sourceHashes();
let browser;
try {
  const serveUrl = await bundle({ entryPoint: join(root, "remotion/explainer-proof.tsx"), outDir: tmp, enableCaching: false });
  browser = await openBrowser("chrome", { browserExecutable: process.env.ARTICLE_RENDER_BROWSER });
  const common = { serveUrl, puppeteerInstance: browser };
  const composition = await selectComposition({ ...common, id: "ExplainerProof", inputProps: { story: motionStorySlugs[0], staticReference: false } });
  const end = composition.durationInFrames - 1;
  const phases = [0, Math.round(end * .5), Math.ceil(end * .86), end];
  for (const story of motionStorySlugs) {
    const markup = renderToStaticMarkup(createElement(ExplainerHero, { story }));
    const actors = [...markup.matchAll(/data-explainer-actor="([^"]+)"/g)].map(m => m[1]);
    assert.equal(actors.length, 1, story + ": expected exactly one authored actor");
    const frames = [];
    for (const [index, frame] of [...phases, end].entries()) {
      // The registration has fixed metadata; renderStill reads the resolved
      // composition.props as well as inputProps. Set both for every pose.
      const inputProps = { story, staticReference: index === 4 };
      const { buffer } = await renderStill({ ...common, composition: { ...composition, props: inputProps }, frame, inputProps, imageFormat: "png" });
      assert(buffer);
      const { data, info } = await sharp(buffer).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      assert.deepEqual([info.width, info.height, info.channels], [600, 500, 3]);
      frames.push({ buffer, data });
    }
    const counts = frames.slice(1).map((item, i) => changes(frames[i].data, item.data));
    assert(counts[0] > 24 && counts[1] > 24, story + ": actor did not move in both intervals: " + counts);
    assert.equal(counts[2], 0, story + ": unsettled final hold");
    assert.equal(counts[3], 0, story + ": final no longer matches the static print");
    const { paper, ink, spot, material } = pressRun(story);
    assert.equal("#" + frames[3].data.subarray(0, 3).toString("hex"), paper, story + ": wrong stock");
    const sourceRGB = value => [...Buffer.from(value.slice(1), "hex")];
    for (const [role, value] of [["ink", ink], ["material", material], ["accent", spot]]) {
      const rgb = sourceRGB(value), data = frames[3].data;
      // Some plates print only a tint of a pigment. Derive its opacity from
      // the SAME SVG; allow one channel step of raster alpha rounding on tints.
      const tints = [...markup.matchAll(/<[^>]+>/g)].map(m => m[0]).filter(tag => tag.includes(`fill="var(--edition-${role})"`))
        .map(tag => tag.match(/fill-opacity="([.\d]+)"/)?.[1]).filter(Boolean).map(Number);
      for (const match of markup.matchAll(/color-mix\(in srgb, var\(--edition-([a-z]+)\) ([.\d]+)%, var\(--edition-paper\)\)/g)) {
        if (match[1] === role) tints.push(Number(match[2]) / 100);
      }
      const blends = tints.map(t => rgb.map((ch, j) => Math.round(ch*t + sourceRGB(paper)[j]*(1-t))));
      let count = 0;
      for (let i = 0; i < data.length && count <= 10; i += 3) {
        if ((data[i] === rgb[0] && data[i+1] === rgb[1] && data[i+2] === rgb[2]) ||
          blends.some(triple => triple.every((ch, j) => Math.abs(data[i+j] - ch) <= 1))) count++;
      }
      assert(count > 10, story + ": missing print colour " + value);
    }
    const header = Buffer.from(`<svg width="1800" height="76" xmlns="http://www.w3.org/2000/svg"><rect width="1800" height="76" fill="${paper}"/><g font-family="Arial,sans-serif" fill="${ink}"><text x="20" y="32" font-size="26" font-weight="600">${escape(explainerHeroes[story].title)}</text>${["Start · 0%", "In transit · 50%", "Settled · 100%"].map((label,j) => `<text x="${20+600*j}" y="64" font-size="18">${label}</text>`).join("")}</g></svg>`);
    const filename = story + ".png";
    const sheet = await sharp({ create: { width: 1800, height: 576, channels: 3, background: paper } })
      .composite([{ input: header, left: 0, top: 0 }, ...[0, 1, 3].map((index, col) => ({ input: frames[index].buffer, left: col*600, top: 76 }))]).png().toBuffer();
    await writeFile(join(run, filename), sheet);
    films.push({ story, actor: actors[0], palette: { paper, ink, material, spot }, file: filename, sha256: sha(sheet),
      rgbSha256: frames.map(f => sha(f.data)), changedPixels: { startToMiddle: counts[0], middleToHold: counts[1], holdToEnd: counts[2], endToStatic: counts[3] } });
    console.log(story, counts);
  }
  assert.deepEqual(await sourceHashes(), inputs, "Proof sources changed during the run");
  const preview = await sharp({ create: { width: 900, height: 288 * films.length, channels: 3, background: "white" } })
    .composite(await Promise.all(films.map(async (film, i) => ({
      input: await sharp(join(run, film.file)).resize(900, 288).png().toBuffer(), left: 0, top: 288*i,
    })))).png().toBuffer();
  await writeFile(join(run, "proof-index.png"), preview);
  await writeFile(join(run, "verified.json"), JSON.stringify({ kind: "Offline light-edition drawing proof, not page interaction or deployment evidence",
    renderer: "Remotion", dimensions: [600, 500], poses: ["0%", "50%", "86%", "100%", "static reference"],
    overview: { file: "proof-index.png", sha256: sha(preview) }, inputs: Object.fromEntries(inputs), films }, null, 2) + "\n");
  console.log("Verified filmstrips:", run);
} finally {
  if (browser) await browser.close({ silent: true });
  await rm(tmp, { recursive: true, force: true }); // Only this invocation's private bundle.
}
