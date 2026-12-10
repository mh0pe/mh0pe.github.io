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

## Baseline snapshot discrepancy

The forward SVG regression test reports a mismatch for `workspace-security/middle`. That scene was not changed by this writing revision. To isolate the cause, the review bundled `StoryScene` and every application dependency directly from Git objects at baseline commit `e708d225e5388925edcd030b051c5708aeea008d`, then rendered and hashed the same accepted frame range as the regression test. The baseline and current scene produce the same hash:

| Source | SHA-256 for `workspace-security/middle` |
| --- | --- |
| Stored Wada fixture | `32d9ea14496048318824f47d3b5c6d865b91a582c2e7ad842c17649bf25b99c6` |
| Baseline Git sources | `87b192a9a353466e5022b5ba6add70bc9a018d76c122a52ee972f5409d54fdfc` |
| Current sources | `87b192a9a353466e5022b5ba6add70bc9a018d76c122a52ee972f5409d54fdfc` |

The opening and ending hashes match both the stored fixture and baseline. The initial spot check left the workspace fixture unchanged pending a complete comparison. This is an existing mismatch between the checked-in fixture and baseline source, not an effect of evidence rendering or the edited captions.

A subsequent complete audit rendered all 29 accepted forward ranges from the same frozen Git baseline and current sources. It found one additional stale fixture, `handoffs-that-carry-the-work/middle`:

| Source | SHA-256 for `handoffs-that-carry-the-work/middle` |
| --- | --- |
| Stored Wada fixture | `a6788306f3e70ce422115209b1d74ad3385c01043657ab95442a284da89ee1d4` |
| Baseline Git sources | `f2cda1c3fc329547a26ba487fff557ab65268788ef07221b1019a0c298b46416` |
| Current sources | `f2cda1c3fc329547a26ba487fff557ab65268788ef07221b1019a0c298b46416` |

These are the complete mismatch set against the respective stored fixtures at baseline and in the revision. All 19 unaffected ranges have identical baseline and current hashes. The other 10 ranges contain only the reviewed transpiler, MCP, and cloud changes described below. Every accepted start and end frame remains unchanged. `forward-hash-audit.json` records all 29 ranges, both original stored hashes, both rendered hashes, equality flags, and timing checks.

After reviewing that independent comparison, the root task authorized correcting exactly these two stale Wada expectations to the matching baseline/current values shown above. The correction repairs the fixtures to match existing source output; it changes no animation geometry, frames, text, or application code. The audit JSON retains the pre-correction expected hashes so the repair remains reviewable. No other previously unaffected fixture was changed.

`node --test tests/article-forward-geometry.test.mjs` then passed across every accepted forward frame in all 29 ranges.

Apart from the two independently verified baseline-fixture repairs above, only hashes for reviewed editorial changes were refreshed: four cloud chapters, the transpiler opening and middle chapters, and four MCP chapters. The transpiler ending remained byte-identical. The MCP change replaces the overbroad inspection label with `Inspect before export`; its caption now distinguishes intermediate Office-to-PDF conversion from exporting selected image assets. These updates preserve the existing motion geometry and frame ranges.

## Final source and editorial pass

The independent pass checked excerpt labels, claim scope, source correspondence, paragraph and example order, and agreement between the prose and its diagrams. The resulting corrections were the source-summary label for synthesized tables, the transpiler caption's explicit distinction between shared content and setting equivalence, and the MCP inspection caption's recognition of intermediate conversion. No further substantive discrepancy was identified in the integrated articles.

The existing `editorial-credibility-phase2` checks were updated to the verified MCP and cloud evidence sources and the revised takeaway decisions. Stable section IDs, complete source references, and the 100–200 character sharing-description contract remain enforced. The source completeness check now includes evidence-block citations. The three focused checks passed after the root task corrected the short `slowest-shard` sharing description. Focused ESLint also passed for the edited semantic test, motion captions, mobile labels, and capability scenes.

The first three security editorial checks in `article-story-contract.test.mjs` now verify the revised outcomes paragraph beside the ending figure, all four legacy anchors, the captured positive fixture and empty-results control, explicit report and coverage handling, pinned source links, and the untrusted-workspace boundary. Obsolete full-prose hashes were removed. The accepted motion recipe hash remains unchanged. All three focused security checks passed, including the current exported document; focused ESLint also passed.

The root integration pass remains responsible for the complete build, final article inventory, exported-page checks, and visual acceptance. No publication, commit, or push was performed by the pipeline implementation task.
