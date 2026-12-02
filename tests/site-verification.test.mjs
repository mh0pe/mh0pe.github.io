import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { discoverExportCatalog } from "../tools/export-catalog.mjs";
import { createPagesServer } from "../tools/serve-pages.mjs";

const verificationFile = "google5aa63c9c86bf242e.html";
const expected = Buffer.from(`google-site-verification: ${verificationFile}`);
const root = new URL("../", import.meta.url);

test("Google verification is exported unchanged and served directly at the site root", async (context) => {
  const source = await readFile(new URL(`public/${verificationFile}`, root));
  const exported = await readFile(new URL(`pages-dist/${verificationFile}`, root));
  assert.deepEqual(source, expected, "the verification response must contain Google's exact token");
  assert.deepEqual(exported, source, "export must preserve the public verification file byte for byte");

  const server = createPagesServer(fileURLToPath(new URL("pages-dist", root)));
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  context.after(() => {
    server.closeAllConnections();
    return new Promise((resolve) => server.close(resolve));
  });

  const response = await fetch(`http://127.0.0.1:${server.address().port}/${verificationFile}`, {
    redirect: "manual",
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("location"), null);
  assert.equal(response.headers.get("content-type"), "text/html; charset=utf-8");
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), expected);
});

test("page audits exclude only the declared root verification asset", async (context) => {
  const directory = await mkdtemp(join(tmpdir(), "verification-catalog-"));
  context.after(() => rm(directory, { recursive: true, force: true }));
  await mkdir(join(directory, "nested"));
  const pages = ["index.html", "404.html", "google-help.html", "google0000000000000000.html", `nested/${verificationFile}`];
  await Promise.all([
    ...pages.map((path) => writeFile(join(directory, path), "<!doctype html><title>Page</title>")),
    writeFile(join(directory, verificationFile), expected),
  ]);

  const catalog = await discoverExportCatalog(directory);
  assert.deepEqual(catalog.map(({ output }) => output).sort(), pages.sort());
});
