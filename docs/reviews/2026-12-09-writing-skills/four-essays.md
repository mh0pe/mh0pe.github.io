# Writing-skill revision: four engineering essays

Date: 9 December 2026.

Reviewed baseline: `e708d225e5388925edcd030b051c5708aeea008d`.

## Scope and method

This pass applies the two requested skill repositories to the four essays that already had concrete evidence and bounded arguments:

- `app/data/new-engineering-essays.ts`: sharding and Rust bindings.
- `app/data/zero-findings.ts`: scan coverage and freshness.
- `app/data/turbolean-essay.ts`: compiler proof scope.

Skill versions inspected:

| Repository | Commit | Applied guidance |
| --- | --- | --- |
| [IrtezaAsadRizvi/article-writing-skills](https://github.com/IrtezaAsadRizvi/article-writing-skills) | `a96fe2406fff53cee399d29adfb5077f9378cdd2` | `andrej-karpathy/SKILL.md`: center a real artifact, explain the mechanism, show results beside the claim, distinguish knowledge from interpretation. |
| [nadiem99/claude-writing-skills](https://github.com/nadiem99/claude-writing-skills) | `5b52111e1bd30e93643929f17155e82aa26f771f` | Coach, selective outline/draft work, edit, source-check, and top-edit, with writing principles and style checks. |

The editing uses the author's existing contribution history and voice. It does not invent autobiographical material, imitate another author's identity, or add humor and numerical comparisons merely to satisfy a checklist. The user's punctuation preference takes precedence over the style skill's em-dash suggestion. The source skill repositories remain unchanged.

Coach came before line editing. The existing sharding, Rust, and TurboLean arguments passed the thesis and structure checks. Their main need was an inspectable mechanism. Zero-findings had a complete argument on its interactive page but an incomplete exported presentation because its promised records were absent. The revisions address those gaps without replacing the essays with generic tutorials.

All article slugs, section IDs, existing source IDs, attribution, and section paragraph counts are preserved. The unchanged paragraph counts retain existing motion associations. New evidence blocks have article-wide stable IDs and explicit provenance.

## 1. The slowest shard is the build

**Teach sentence:** Place the largest recorded jobs on the currently least loaded workers, then separately verify that the assignment preserves every test identity exactly once.

The historical Windows replay and collection counts remain. Added a four-job trace, the actual heap-based packing function, and the actual list-equality assertion from the collection regression fixture. The prose now explains deterministic tie-breaks and why an omitted test and a duplicate can cancel in a count-only comparison.

New blocks:

| ID | Provenance | Purpose |
| --- | --- | --- |
| `four-job-packing` | Illustrative | Jobs of 9, 8, 3, and 2 units produce loads of 11 and 11. |
| `packing-function` | Source excerpt | Show descending weight, key tie-break, heap selection, and updated load. |
| `membership-assertion` | Source excerpt | Show sorted identity-list equality, retaining duplicate entries. |

The example weights are expressly invented units. They are not new ASH timing observations, and the text does not claim the heuristic is optimal for every input. The recorded 4,708 to 1,695 test-second comparison remains a replay, and collection remains distinct from successful execution.

## 2. Support is a matrix, not a version number

**Teach sentence:** A header belongs in the generated bindings only when its SDK, component, and chip-capability conditions all hold.

Replaced the shelf-and-box opening with the actual camera capability problem. Added the nested include guards and four logical cases, including the positive case where all conditions hold. The table uses defined-macro predicates because the source uses `#ifdef`; it does not assign unsupported capability claims to named physical boards.

New blocks:

| ID | Provenance | Purpose |
| --- | --- | --- |
| `camera-include-guards` | Source excerpt | Show the outer version guard, camera component guard, and inner CSI guard. |
| `camera-configuration-cases` | Illustrative | Derive the included header groups for four predicate combinations. |

The prior wording that the matrix described configurations “exercised” overstated the evidence. The revision says that the pinned workflow configures builds. It names the actual excluded target/version combinations and makes no claim that a configured number of jobs passed. Compilation and hardware behavior remain separate claims.

The camera excerpt retains the real guards and includes; unrelated driver blocks inside the same outer version guard are explicitly omitted.

## 3. What does zero findings actually mean?

**Teach sentence:** A zero finding count needs planned-versus-completed coverage and input-age evidence before it can support a release decision.

Added the two illustrative scan records directly to the article body. Replaced the scroll-dependent introduction. Both records report zero, while Scan B has a missing infrastructure check and stale dependency data. The distinction now survives a static representation.

Added the historical Grype database-age case from ASH #696, an inventory of actual serialized fields, and the exact regression assertion that reads stale/warn/enforced values back from flat JSON. The argument now reaches the actual persisted representation instead of stopping at the request to preserve evidence.

New blocks:

| ID | Provenance | Purpose |
| --- | --- | --- |
| `two-zero-finding-records` | Illustrative | Preserve the comparison without animation or scrolling. |
| `recorded-database-age-case` | Recorded output | Summarize the controlled historical mtime, default-policy, and warning-policy cases. |
| `persisted-evidence-fields` | Source summary | Identify scanner coverage fields and content-database fields. |
| `staleness-round-trip-assertion` | Source excerpt | Show that warn retains stale=true and enforced=false after JSON serialization. |

The coverage example now explains why the denominator fell from eleven to nine. Two real templates were restored to evaluation, while two unparseable candidates left the target count and retained notices. No missing target is described as a discovered vulnerability.

The table of serialized fields is a source-derived inventory, not fabricated raw scan JSON. The historical Grype result is expressly a controlled test recorded in the PR. No scanner or production environment was rerun for this editing pass.

## 4. Where does the proof stop?

**Teach sentence:** Classifying a lowered function as proved requires the theorem's conditions across its reachable call chain, and the result covers the modeled value and heap under those conditions.

The opening now uses the existing heap discrepancy. Added the actual four-declaration L2Qual fixture, expected positive and negative classifier cases from neighboring tests, and the exact local-call theorem statement. The theorem caption explains `h_env`, `h_map`, `h_lower`, `h_eval`, and the repeated value/heap pair. The omitted proof body is disclosed.

Added a static table containing all three receipt rows. The input summary retains the measured source revision, toolchain, and pinned Batteries revision. Existing distinctions between the receipt commit, measured source, fork results, and later upstream work remain.

New blocks:

| ID | Provenance | Purpose |
| --- | --- | --- |
| `qualifying-call-fixture` | Source excerpt | Let the reader inspect chainA, chainB, leaf, and caller. |
| `classifier-acceptance-cases` | Source summary | Show the expected proved and lowered_unproved classifications asserted by tests. |
| `local-call-theorem-statement` | Source excerpt | Put the actual hypotheses and conclusion beside the prose explanation. |
| `pinned-coverage-receipt` | Recorded output | Preserve all categories and denominators in static output. |

The classifier cases are inspected regression expectations. They are not presented as a new Lean run. The theorem remains a forward statement about successful evaluation in the two models. It is not expanded into a termination, failure-behavior, recursive-compiler, or native-executable guarantee.

## Source-check ledger

“Verified” below identifies what was verified: source contents, recorded historical evidence, or a small local illustration. It does not imply that the upstream project's full validation was rerun.

| Claim or artifact | Status | Primary evidence and treatment |
| --- | --- | --- |
| Shard placement sorts descending weights, then stable keys, and uses a least-loaded heap. | Verified by source inspection | [Pinned planner, 7ecdf1d](https://github.com/awslabs/automated-security-helper/blob/7ecdf1d799a8ed5fa01122899b9f9fd441fa9cae/tests/utils/shard_plan.py). The article's function matches the source after removing only its docstring. |
| Example weights 9, 8, 3, 2 produce worker totals 11 and 11. | Verified by local illustration | Executed the pinned packing function against these declared example weights. No project benchmark inference. |
| Identity comparison retains duplicates and includes unseen-test cases. | Verified by source inspection | [Pinned test, 7ecdf1d](https://github.com/awslabs/automated-security-helper/blob/7ecdf1d799a8ed5fa01122899b9f9fd441fa9cae/tests/unit/test_shard_plan.py#L480-L499). Exact excerpt after dedenting. |
| Historical 4,708/1,695/1,659 replay and 7,832/61,601 collection counts. | Verified as recorded evidence | [ASH #965](https://github.com/awslabs/automated-security-helper/pull/965). These are preserved as replay and collect-only results. |
| Camera header inclusion requires nested version, component, and capability guards. | Verified by source inspection | [bindings.h, f220717](https://github.com/esp-rs/esp-idf-sys/blob/f220717b2b23088cd2372ccab28db3fff84b89a6/src/include/esp-idf/bindings.h). Four cases derived from the actual guards. |
| Configured CI cells were “exercised.” | Overstated in baseline; corrected | [ci.yml, f220717](https://github.com/esp-rs/esp-idf-sys/blob/f220717b2b23088cd2372ccab28db3fff84b89a6/.github/workflows/ci.yml). Now described as configured combinations and exclusions. No numeric pass count. |
| Four of eleven candidates included two missed templates and two bad candidates; later result attempted nine and failed none. | Verified as recorded evidence | [ASH #640](https://github.com/awslabs/automated-security-helper/pull/640), coverage discussion. Notices for unparseable inputs remain explicit. |
| Recent mtime concealed a database whose built metadata was ten days old; changed default exited 1, warn exited 0. | Verified as controlled historical evidence | [ASH #696](https://github.com/awslabs/automated-security-helper/pull/696), real Grype v0.111.0 test record. Deliberate aging and historical status disclosed. |
| Coverage fields survive in scanner_metrics, and unreported target counts remain distinguishable from zero. | Verified by source inspection | [Report emitter, 36824ca](https://github.com/awslabs/automated-security-helper/blob/36824ca953a444d371ad20a03a4eb4a4a3dd2b37/automated_security_helper/plugin_modules/ash_builtin/reporters/report_content_emitter.py#L100-L138). |
| Warn retains stale=true and enforced=false in content_databases. | Verified by source inspection | [Flat reporter](https://github.com/awslabs/automated-security-helper/blob/fbc3693d70d41efb640a81be585de5eb17fdd894/automated_security_helper/plugin_modules/ash_builtin/reporters/flatjson_reporter.py) and [exact assertion](https://github.com/awslabs/automated-security-helper/blob/fbc3693d70d41efb640a81be585de5eb17fdd894/tests/unit/utils/test_content_db_staleness.py#L327-L346), fbc3693. |
| L2Qual, erased-argument, and recursive-callee classification expectations. | Verified by source inspection | [Pinned classifier tests, 33edb2d](https://github.com/awsmadi/turbo-lean/blob/33edb2ddad34fcc6c7d834f1b4e6d17f51b2c0ae/scripts/lcnf_coverage.py#L5288-L5331). The displayed Lean fixture matches the embedded source string exactly. |
| The local-call theorem preserves successful result value and modeled heap under its hypotheses. | Verified by statement inspection | [LowerCalls.lean, 33edb2d](https://github.com/awsmadi/turbo-lean/blob/33edb2ddad34fcc6c7d834f1b4e6d17f51b2c0ae/lean/LeanNative/Proofs/LowerCalls.lean#L1405-L1425). Statement excerpt matches; proof body omitted and not independently re-proved. |
| All three receipt rows and category sums. | Verified against pinned JSON | [Receipt 33edb2d](https://github.com/awsmadi/turbo-lean/blob/33edb2ddad34fcc6c7d834f1b4e6d17f51b2c0ae/scripts/lcnf_coverage_results.json), measured source `00045873f1a13ecc38c519f1b0b5b6557570ef08`. Every displayed cell matches, and each category sum equals its denominator. |

## Top-edit and validation result

**Editorial verdict: clean for integration.** No major structural repair remains in these four essays. The additions are tied to the argument instead of being detached code samples. Generic passages were replaced where an actual mechanism could do the work. Necessary technical distinctions and historical qualifiers were retained rather than removed by a mechanical style rule.

Completed checks:

- Parsed all four article objects and validated all thirteen evidence blocks through the shared content helper.
- Verified article-wide unique block IDs, valid placement, table dimensions, and source references.
- Compared section IDs and paragraph counts with the baseline through the TypeScript AST; all are unchanged.
- Checked that every code block retains its final newline.
- Compared the packing loop, membership assertion, stale/warn assertion, theorem statement, and embedded Lean fixture with the pinned source.
- Executed the four-job illustration using the pinned packing function and checked the resulting assignment and totals.
- Compared all static receipt cells and sums with the pinned receipt.
- Ran `git diff --check` on the three article data files.
- The content-pipeline review verified that the static scan comparison and full proof receipt, including captions, survive RSS and Markdown serialization. Its focused regression checks passed.

Remaining limits: this pass does not rerun ASH, the entire shard test suite, ESP-IDF builds, hardware tests, or the Lean proof and coverage pipeline. No fresh benchmark or new upstream behavior is claimed. Root integration owns the final site build, broader visual review, date metadata, and publication decision.
