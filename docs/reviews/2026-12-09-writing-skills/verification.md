# Integration and verification

Review date: December 9, 2026, Pacific. Baseline: `e708d225e5388925edcd030b051c5708aeea008d`.

## What changed

All 13 articles were reviewed and revised. Nine older essays were rebuilt around a concrete implementation or recorded result; four newer essays received focused teaching examples and clearer evidence boundaries. The final inventory is **45 portable evidence blocks: 28 code blocks, 4 output blocks, and 13 tables**.

The article model, HTML renderer, RSS builder, and Markdown exporter now share the same block order and citations. The homepage, Writing and Work introductions, About closing, proof and capability summaries, architecture decisions, illustration labels, and sharing assets were aligned with the revised claims. Public article slugs and section anchors remain intact.

Read the [complete article previews](articles/README.md), the [editorial decisions](README.md), and the [browser captures](screenshots/README.md). [verification.json](verification.json) records the measured totals and input hashes.

## Completed checks

| Check | Result | Scope and qualification |
| --- | --- | --- |
| `npm run build:pages` | Passed | Production build and complete static export. Local host compatibility settings are described below. |
| `npx tsc --noEmit` | Passed | No TypeScript errors. |
| `npm run lint` | Passed with 2 existing warnings | Both unused-variable warnings are in `docs/reviews/feature-edition/plates.mjs`; no new lint error. |
| `node --test tests/*.test.mjs` | 1,012 passed, 0 failed, 1 skipped | The local build has no PostHog settings, so the configured analytics artifact check is skipped. The release workflow's analytics configuration still has its own passing check. |
| Independent export comparison | 940 equality checks passed | All 45 blocks across 13 HTML articles, 13 Markdown companions, and RSS. All 12 negative controls detected the injected in-memory mismatch. |
| Full viewport audit | 360 combinations, 0 contract failures | 30 routes, light and dark themes, and widths of 320, 390, 720, 768, 1024, and 1440 pixels. |
| Focused evidence browser audit | 52 page combinations and 180 block checks, 0 failures | All 13 articles in both themes at 390 and 1440 pixels. Exact block inventory, readable text, bounded page width, keyboard focus, horizontal scrolling, native table headers, and captions. |
| Forward SVG regression | All 29 accepted ranges passed | The local review passed under Node 24. Release CI exposed a Node 22 rounding difference; the subsequent deterministic-easing correction passes all 29 ranges under both runtimes. See the runtime correction below. |

The full regression suite and 360-case audit preceded the final transparent-fill correction in the CDK opening. The affected opening was rebuilt and checked separately afterward; the article data and portable evidence renderer did not change. The final follow-up results are recorded below.

The viewport audit checks document overflow, broken images, reading and artwork clipping, article spread layout, heading and main-landmark counts, and font loading. Its raw candidate lists also include intentionally hidden navigation and inline text bounding boxes; those lists are not equivalent to failing checks. This is a defined browser regression check, not a claim of a complete accessibility audit.

## Final illustration follow-up

A captured animated phone frame exposed an opaque moving highlight over the old CDK import name. The correction makes that outline transparent while retaining its path, stroke, motion offset, and stationary labels. This closes a readability issue that the automated layout contract did not detect. See [the visual review](cloud-visual-alignment.md).

The final build passed. All **67 focused illustration and article-rendering tests passed**, with no skips or failures. The rebuilt cloud article also passed **12 browser combinations** across the six widths and both themes. A new animated phone capture was inspected directly: `jest-cleanup` and `jest-autoclean` both remain visible beneath the moving outline. The independent export comparison and article preview manifest were regenerated from this final build.

## Evidence fidelity and historical limits

The [independent content comparison](portable-content-verification.md) checks exact code and output payloads, whitespace, table cells, block order, captions, provenance labels, and source links. Expected values are extracted from article data and compared with separately parsed HTML, XML, and Markdown, rather than relying on the site's renderer to calculate both sides.

The final article previews are copied from the static Markdown export. Their manifest binds each preview to its HTML counterpart and the RSS feed. Historical measurements in the essays retain their original scope. This editorial task did not rerun the external scanner suites, compiler proofs, compatibility matrices, or hardware experiments cited by those essays.

The [forward-frame audit](forward-hash-audit.json) retains the pre-correction fixture hashes, frozen-baseline render hashes, current render hashes, and accepted ranges. The original comparison was performed under Node 24. The later release found that the two original values were valid under Node 22; the stale-fixture interpretation is withdrawn. [The runtime correction](runtime-rendering-correction.md) explains the deterministic arithmetic repair and exact verification across both runtimes.

## Local build environment

The normal source build required host-specific accommodations in this workspace:

- The available `/usr/bin/chromium` wrapper had no usable browser binary. Remotion installed its supported Chrome Headless Shell, version 149.0.7790.0, for local rendering and browser checks.
- The host denied `os.networkInterfaces()` with `ERR_SYSTEM_ERROR` and `uv_interface_addresses`. A temporary preload returned the loopback interface only for that exact host error so Remotion could render local assets. Application code and the release workflow were not changed to suppress network errors.
- The build used `RAYON_NUM_THREADS=2`, `UV_THREADPOOL_SIZE=2`, and a 4 GB Node heap limit. The browser wrapper used `--no-sandbox` inside this isolated execution environment.
- The preview server and browser ran in the same process tree because separately launched tool sessions could not connect to one another's loopback ports. The runner checked that the server returned a real page with `main` and `h1` before starting the audit.

These temporary runtime helpers are not part of the production site. They do not alter article content, expected test results, or static asset semantics.

## Release runtime follow-up

The first release attempt passed 1,012 tests and failed the forward-SVG snapshot check under Node 22.23.3. This was a last-bit arithmetic difference from the local Node 24.22.3 runtime. The correction preserves the same cubic curve and strict normalizer, and all 29 ranges now produce identical hashes in both runtimes. See [runtime-rendering-correction.md](runtime-rendering-correction.md) for the complete frame comparison and correction of the earlier stale-fixture diagnosis.

## Remaining maintenance and release boundary

The dependency audit reports **28 preexisting package entries: 2 critical, 12 high, and 14 moderate**. Both dependency files are byte-identical to the baseline. These entries include transitive severity propagation and are not 28 independent vulnerabilities. The [dependency review](final-editorial-review.md) records exact packages, locked versions, advisory links, and the relevance of the static Pages deployment. This writing change does not claim to patch them.

The result is prepared for review on `editorial/writing-skills-2026-12-09`. `PRODUCT.md` requires separate approval of the exact preview before public release. This review branch does not deploy the site, merge into `main`, or resubmit any external publisher copy.
