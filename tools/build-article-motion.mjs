import { build } from "esbuild";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const result = await build({
  absWorkingDir: root,
  entryPoints: [resolve(root, "app/components/blog/motion/player-entry.tsx")],
  outfile: resolve(root, "public/article-motion.js"), bundle: true, format: "iife",
  platform: "browser", target: ["es2020"], minify: true, legalComments: "eof", metafile: true,
  define: { "process.env.NODE_ENV": '"production"' },
  tsconfig: resolve(root, "tsconfig.json"),
});
await mkdir(resolve(root, "build/local-preview"), { recursive: true });
await writeFile(resolve(root, "build/local-preview/article-motion-metafile.json"), JSON.stringify(result.metafile, null, 2));
const output = Object.values(result.metafile.outputs)[0];
const compressed = gzipSync(await readFile(resolve(root, "public/article-motion.js"))).byteLength;
if (output.bytes > 270_000 || compressed > 85_000) {
  throw new Error(`Article motion exceeded its 270 KB raw / 85 KB gzip budget: ${output.bytes} raw, ${compressed} gzip.`);
}
console.log(`Isolated article motion: ${output.bytes} bytes (${compressed} gzip); no runtime imports.`);
