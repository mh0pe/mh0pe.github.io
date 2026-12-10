# Portable article evidence

Date: December 9, 2026

## Purpose

The article catalog previously held only prose and step lists. Technical examples rendered outside that catalog could disappear from RSS, and the Markdown exporter collapsed repeated spaces and blank lines inside code. The revision makes evidence part of the article data and preserves it through each reading format.

## Data contract

`app/data/article-content.ts` exports `ArticleBlock` and `articleSectionContent()`.

Every block has a stable, article-wide `id`, a `title`, a `caption`, and a `provenance` value. The allowed provenance values are `source-excerpt`, `source-summary`, `illustrative`, and `recorded-output`. A source summary synthesizes inspected implementation, such as a field-mapping table; an excerpt reproduces source text. Optional `sourceIds` refer to the containing article's bibliography. Optional `afterParagraph` is a zero-based paragraph index; omitting it places the block after the last paragraph.

| Kind | Additional fields | Purpose |
| --- | --- | --- |
| `code` | `language`, `code` | A source excerpt or explicitly illustrative implementation |
| `output` | optional `language`, `text` | Recorded output or a labeled illustrative result |
| `table` | `columns`, `rows` | Static records and comparisons that remain legible without animation |

All values are readonly. Blocks at the same paragraph retain their declared order. A section with no paragraphs can still contain blocks. Invalid placement, duplicate block IDs within a section, malformed table rows, and unresolved block citations fail visibly rather than disappearing during publication. Article authors must keep block IDs unique across the entire article; the corpus verification checks this across sections.

## Rendering and syndication

`ArticleEvidence.tsx` renders ordinary HTML. Code and output remain selectable text in keyboard-focusable scroll regions. Tables include a native caption, column headers, and row headers. The title, provenance label, explanatory caption, and source links appear beside each example.

`ArticlePage.tsx` uses the shared content order. Story figures still use the original paragraph index, so inserting an evidence block does not attach a figure to a different paragraph. Section citation lists omit links already carried by an example or figure; the full bibliography remains present.

`tools/build-feed.mjs` uses both the shared order and the same static evidence renderer as the page. RSS therefore carries the code, output, table cells, captions, provenance, and sources. It does not depend on the site's animation or styling. The new stylesheet uses existing typography and theme tokens, allows horizontal scrolling where necessary, and participates in the existing static export compaction.

`tools/export-markdown.mjs` protects fenced blocks before normalizing prose whitespace. It recognizes backtick and tilde fences and respects longer enclosing fences. Code indentation, aligned output, trailing spaces within examples, and repeated empty lines survive the export. Inline label separation uses a colon.

## Focused verification

The following commands passed before integration:

```sh
node --test tests/article-evidence.test.mjs
npx eslint app/data/article-content.ts app/components/blog/ArticleEvidence.tsx app/components/blog/ArticlePage.tsx tools/build-feed.mjs tools/export-markdown.mjs tools/export-stylesheets.mjs tests/article-evidence.test.mjs
```

The seven regression cases cover:

1. Evidence order and preservation of original paragraph indices.
2. Invalid placement, duplicate IDs, malformed tables, and missing citations.
3. Exact code and output text in static HTML, including escaping and whitespace.
4. Static table records and their accessible headers.
5. Identical evidence in the feed, in the same reading order.
6. Exact code and output whitespace in Markdown, with table records and citation labels.
7. Prose cleanup around longer backtick fences and tilde fences.

The existing feed assertion now accepts numeric entities such as `&#x27;`, which React emits for apostrophes. It continues to reject unescaped ampersands. This is an encoding correction, not a relaxation of content escaping.

After the four evidence-focused essays were revised, all 13 of their blocks passed placement, article-wide ID uniqueness, and source-reference checks. The `two-zero-finding-records` and `pinned-coverage-receipt` tables were checked directly through static HTML, RSS, and Markdown. Every table cell and both captions survived. After all revisions were integrated into the final catalog, the same placement, article-wide ID uniqueness, and source-reference checks passed for all 45 blocks in 13 articles.

## Snapshot runtime correction

The initial local comparison found different stored hashes for `workspace-security/middle` and `handoffs-that-carry-the-work/middle`, while frozen baseline and current source agreed locally. It incorrectly classified the stored expectations as stale. Release CI then reproduced the original hashes under Node 22.23.3; the local audit had used Node 24.22.3.

The discrepancy was last-bit rounding from cubic exponentiation in the shared easing function. The [runtime correction](runtime-rendering-correction.md) documents the failure, withdraws the stale-fixture interpretation, and replaces exponentiation by 3 with explicit multiplication. The mathematical curve, article content, frame ranges, and strict snapshot normalizer remain unchanged. All 29 accepted ranges now agree across both Node versions. The original [forward audit](forward-hash-audit.json) remains a historical Node 24 comparison.

The ten reviewed editorial ranges are still the four cloud chapters, transpiler opening and middle chapters, and four MCP chapters. The MCP label remains `Inspect before export`, with its caption distinguishing intermediate Office-to-PDF conversion from selected image export. Separately, eight exact hashes changed after the deterministic arithmetic repair; the correction record establishes their numerical bounds and preserves every old value.

## Final source and editorial pass

The independent pass checked excerpt labels, claim scope, source correspondence, paragraph and example order, and agreement between the prose and its diagrams. The resulting corrections were the source-summary label for synthesized tables, the transpiler caption's explicit distinction between shared content and setting equivalence, and the MCP inspection caption's recognition of intermediate conversion. No further substantive discrepancy was identified in the integrated articles.

The existing `editorial-credibility-phase2` checks were updated to the verified MCP and cloud evidence sources and the revised takeaway decisions. Stable section IDs, complete source references, and the 100–200 character sharing-description contract remain enforced. The source completeness check now includes evidence-block citations. The three focused checks passed after the root task corrected the short `slowest-shard` sharing description. Focused ESLint also passed for the edited semantic test, motion captions, mobile labels, and capability scenes.

The first three security editorial checks in `article-story-contract.test.mjs` now verify the revised outcomes paragraph beside the ending figure, all four legacy anchors, the captured positive fixture and empty-results control, explicit report and coverage handling, pinned source links, and the untrusted-workspace boundary. Obsolete full-prose hashes were removed. The accepted motion recipe hash remains unchanged. All three focused security checks passed, including the current exported document; focused ESLint also passed.

The root integration pass remains responsible for the complete build, final article inventory, exported-page checks, and visual acceptance. No publication, commit, or push was performed by the pipeline implementation task.
