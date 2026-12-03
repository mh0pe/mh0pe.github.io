import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { tsImport } from "tsx/esm/api";
import seed from "../app/data/attribution-transport.json" with { type: "json" };
import canonical from "../app/data/agent-attribution.json" with { type: "json" };
import sources from "../app/data/agent-attribution-basis.json" with { type: "json" };
import { parseArchiveSearch } from "../app/data/attribution-archive.mjs";

const load = relative => tsImport(new URL(relative, import.meta.url).href, import.meta.url);
const { aggregateAttribution, attributionEvidence, DEFAULT_ATTRIBUTION_FILTERS, rankAttributionRows, readAgentAttributionData, serializeAttributionSearch } = await load("../app/components/attribution-model.ts");
const { default: Explorer } = await load("../app/components/AttributionExplorer.tsx");
const { default: ModelsPage } = await load("../app/models/page.tsx");
const data = readAgentAttributionData(canonical);
const basis = new Map(data.commits.map((commit, index) => [commit.sha, sources.basis[index]]));

test("each source subtotal reconciles to the full SHA-bound records, including fractional associations", () => {
  for (const row of seed.defaultView.rows) {
    const expected = {};
    data.commits.forEach((commit, index) => {
      const modelIds = [...new Set(commit.modelIds)];
      if (!modelIds.includes(row.agent.id)) return;
      const source = sources.basis[index];
      const values = expected[source] ??= { additions: 0, commits: 0 };
      values.additions += commit.additions.code / modelIds.length;
      values.commits += 1 / modelIds.length;
    });
    assert.deepEqual(row.basis, expected, row.agent.label);
    for (const metric of ["additions", "commits"]) {
      assert.equal(Object.values(expected).reduce((sum, values) => sum + values[metric], 0), row[metric]);
    }
  }
});

test("both comparison links open a canonical view with exact totals and the right public evidence", () => {
  const html = renderToStaticMarkup(createElement(ModelsPage));
  for (const [metric, sample, label] of [["additions", seed.defaultView, "lines added"], ["commits", seed.changesView, "code changes"]]) {
    const filters = { ...DEFAULT_ATTRIBUTION_FILTERS, metric };
    const url = new URL("/models/" + serializeAttributionSearch(filters) + "#agent-collaboration", "https://example.org");
    assert.ok(html.includes(`href="${url.pathname}${url.search}${url.hash}">Start with ${label}</a>`));
    assert.deepEqual(parseArchiveSearch(url.search, seed), filters);
    const evidence = attributionEvidence(data, filters);
    assert.deepEqual(sample.commits, evidence.slice(0, 15));
    assert.equal(sample.basis, sample.commits.map(c => basis.get(c.sha)).join(""));
    const rows = rankAttributionRows(seed.defaultView.rows, metric);
    assert.deepEqual(rows, aggregateAttribution(data, filters, basis));
    assert.equal(rows.reduce((total, row) => total + row.commits, 0), evidence.length);
    assert.ok(rows.some(row => row.commits > 0 && row.additions === 0), "zero added code lines is not zero associated changes");
  }
});

test("rendered marks and exact values disclose the source split for mixed, recorded, and inferred associations", () => {
  const html = renderToStaticMarkup(createElement(Explorer));
  for (const row of seed.defaultView.rows) {
    const trace = html.match(new RegExp(`<li[^>]*data-model-id="${row.agent.id}"[^>]*>([\\s\\S]*?)</li>`))?.[1];
    assert.ok(trace, row.agent.label);
    const tr = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].find(match => match[1].includes(row.agent.label + "</th>"))?.[1];
    assert.ok(tr, row.agent.label);
    for (const [code, label] of [["r", "recorded in commits"], ["h", "inferred from history"]]) {
      if (!row.basis[code]) continue;
      const mixed = Object.keys(row.basis).length > 1;
      const expected = metric => (mixed ? row.basis[code][metric].toLocaleString("en-US") + " " : "") + label;
      assert.ok(trace.includes(expected("additions")));
      assert.ok(tr.includes(expected("additions")) && tr.includes(expected("commits")));
    }
  }
});
