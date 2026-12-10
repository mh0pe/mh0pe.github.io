# Nine original essays: writing-skills revision record

Reviewed December 9, 2026, Pacific. Site baseline: `e708d225e5388925edcd030b051c5708aeea008d`.

The final reader-facing content is in `app/data/blog.ts`. The working handoff module, `app/data/article-revisions.ts`, was used to prepare isolated replacements, materialized into the original objects, and removed after deep-equality verification, including code whitespace. Slugs, section IDs, topic metadata, and related links stay stable. The nine revisions add 32 evidence blocks, with source links and provenance that travel through the page and syndication pipeline.

## Skills actually applied

The first repository was read at [`a96fe2406fff53cee399d29adfb5077f9378cdd2`](https://github.com/IrtezaAsadRizvi/article-writing-skills/tree/a96fe2406fff53cee399d29adfb5077f9378cdd2). Its only author skill is `karpathy-article-writing`, in `andrej-karpathy/SKILL.md`. The README and complete skill were read. The applicable method is to center a real implementation artifact, explain only the concepts needed to follow it, place code beside its consequences, and end with a useful next experiment. The author's name is a thinking lens, not a direction to imitate a living writer's voice.

The second repository was read at [`5b52111e1bd30e93643929f17155e82aa26f771f`](https://github.com/nadiem99/claude-writing-skills/tree/5b52111e1bd30e93643929f17155e82aa26f771f). Relevant inputs were `context/writing-principles.md`, `context/brand-guide.md`, `context/voice-notes.md`, `context/ai-tells-checklist.md`, and the complete `coach`, `edit`, `source-check`, and `top-edit` pipeline skills. The brand and voice files are generic templates, so their example biography and publication interests were not imported into this site.

The working sequence was coach triage, artifact selection, structural rewrite, source checking, line editing, and a final repetition/mechanical pass. The user authorized the revisions, so skill suggestions to approve every individual edit were treated as editorial workflow defaults rather than a new permission gate.

Several ornamental instructions were deliberately excluded: invented personal scenes, quantitative quotas, humor quotas, a mandatory speculative closing, and named-author impersonation. Technical uses of words such as “dynamic” were retained when they explain an actual interface property. Source checks use the author's primary implementation and review records; a domain-diversity quota would weaken attribution for these case studies.

## Editorial decisions by article

| Article | Teach sentence | Main artifact |
| --- | --- | --- |
| Workspace security | A shared security plan must preserve project scope and identity, and a displayed policy still needs proof that it reaches execution. | Illustrative two-project workspace, documented dry-run command, and recorded refusal table |
| Agent-integration transpiler | One launch definition can generate native configurations only through explicit field decisions, and each validation layer proves a different property. | Original ASH v3.4.0 input, Claude identity mapping, OpenCode output and builder |
| Reproducible security checks | Scanner participation must be compared before findings, and a pinned executable does not freeze its database or surrounding interpreter environment. | Same-host local/Nix comparison, actual command builder, and recorded Grype database error |
| Editor feedback | A known finding must reach a diagnostic, while an empty control and explicit run status prevent a blank panel from concealing failure. | Captured SARIF fields and committed parser expectations |
| Handoffs | Continuity requires a declared source of current state, preservation of unrelated handoff fields, and a separate decision to approve reusable rules. | Conflicting TOML/JSON fixture and synchronization assertions |
| Yarn PnP for Bazel | Imported dependency state needs graph and file verification before resolver loading, with runtime support stated only at the revision and execution mode actually exercised. | Actual BUILD targets, dependency-using program, resolver integrity record, and qualified validation table |
| Typed SVG DOM | A typed property must retain identity and live state so dependent geometry APIs observe the same mutation. | Rectangle width mutation, bounding-box assertions, and the line-length query |
| AWS Labs MCP | Callers should choose rendering or embedded-asset extraction, inspect before selection, and verify reported output files. | Actual tool argument shapes and extraction-test assertions in the fork |
| CDK and jsii | A copyable documentation path is an interface claim that can be checked against exports, including controls for wrong examples and empty searches. | Incorrect/corrected Jest config and recorded checker failure/success |

### Workspace security

**Coach triage.** The original thesis about preserving local context was identifiable, but the piece did not let the reader inspect scope, identity, or a policy outcome. The revised structure starts with two projects whose basenames and finding paths collide, follows planning and per-project execution, then exposes a policy field that the plan could display without applying.

**Source checks.** [PR #460](https://github.com/awslabs/automated-security-helper/pull/460) supplies the actual planning command, relative-folder behavior, missing-project exception, and CLI refusal record. Its head is `85e210281e256a853501b8a1d751c963f245efd3`. [PR #462](https://github.com/awslabs/automated-security-helper/pull/462) supplies per-project execution. [PR #478](https://github.com/awslabs/automated-security-helper/pull/478), head `2325011b415c4b01890f5de92a160d88cf545e0c`, explicitly identifies three inert workspace policy fields and the separately wired severity ceiling. The article preserves this limitation and the feature-branch merge scope. It does not repeat the review's broad “unique by construction” wording for path-derived keys.

**Artifact and top edit.** Folder names are labeled illustrative; no fabricated dry-run JSON is presented as output. The condensed refusal table is attributed to the review's historical checks. The ending proposes concrete scope, identity, and policy tests. A repeated release-status explanation was moved out of the opening and retained in implementation notes.

### Agent-integration transpiler

**Coach triage.** Architecture and maintenance benefits were asserted without showing a transformation. The rewrite follows one launch definition through two real outputs before explaining validation. A setting-level mapping table exposes the adapter's limits rather than promising universal equivalence.

**Source checks.** All input, output, and builder excerpts use [the original PR #331](https://github.com/awslabs/automated-security-helper/pull/331) head `38cc755ce571ee29ddd25054b605709cbd8b6f51`. The shared `mcp.json` pins ASH `v3.4.0`. Claude's generated `.mcp.json` retains the input object. `mcp_opencode_embedded()` constructs a command array, renames `env`, adds `type: local`, hardcodes `enabled: true`, and omits timeout. The last two decisions remain prominent in the reader text.

`Manifest` is a frozen dataclass with explicit checks, and MCP JSON is loaded as ordinary dictionaries. Pydantic models cover selected output families; the rewrite removes the claim of one universal Pydantic model. `orchestrator.py`, `validate.py`, and the Claude/OpenCode smoke functions distinguish byte drift, structure, schema, artifact-consuming native validation, and a version probe. The validator regression source distinguishes an absent executable from a validator's missing-artifact failure. Fifteen is scoped to the historical contribution, not inferred from current directory counts.

**Artifact and top edit.** Six blocks show the shared input, Claude selection/identity builder, committed OpenCode output, mapping implementation, setting map, and validation scope. Claude's identical JSON is not printed twice. The closing environment-variable exercise follows the exact field renaming the reader has seen. The diagram now says shared launch JSON and typed metadata, replacing its inaccurate “one validated model” claim.

### Reproducible security checks

**Coach triage.** The original discussion of reproducibility had no comparison to anchor it. The revised opening uses the actual four-missing-to-one-missing result and then explains what changed. Environment failures become part of the mechanism instead of abstract caveats about reproducibility.

**Source checks.** [PR #508](https://github.com/awslabs/automated-security-helper/pull/508), head `f42dd57bffc967f3d44e50ab09e20c9f0fc2a87e`, records the same-host, same-tree local/Nix comparison. Missing local scanners were cdk-nag, cfn-nag, grype, and syft; Nix left cdk-nag missing. The inner scan is local mode under `nix develop`, with only the mode argument rewritten. The review explains the Python import-path collision, separately seeded Grype database, no-fallback behavior, local x86_64-linux check, and absent Nix-versus-container comparison. The article preserves all limits relevant to interpreting the result.

**Artifact and top edit.** The table reports participation, not accuracy or speed. The pinned command builder shows `nix develop` passing the rewritten argument list to the inner ASH scan; its caption identifies the caller and the experimental-feature constant omitted from the excerpt. The Grype error is recorded output. The ending asks readers to compare participation and save environment/database information before interpreting changed finding counts. Repeated “not a new benchmark” framing was consolidated into provenance and notes.

### Editor feedback

**Coach triage.** Installation and editor integration were previously described as a pleasant workflow. The new argument is observable: a captured three-result report must become diagnostics, while a clean control must remain empty. Package inspection stays as context for the executable boundary.

**Source checks.** The source baseline is `bd1ce7de6f797548a603ca43d3bf6ab497d3fcee`. The [VS Code README](https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/README.md), captured SARIF, parser tests, and coverage cases were read. The report has three findings at line 2; missing columns remain absent, and -1 offsets are unknown sentinels. The empty-results fixture is a control made from the captured report, not an independent claim of a live clean scan. The source documents executable-name collision, `ashx` fallback conditions, current-report handling, coverage interpretation, workspace trust, and separate stub/real-ASH/installed-VSIX test paths.

**Artifact and top edit.** The SARIF excerpt omits unrelated fields and all credential values. The expectations table summarizes test assertions. The article does not equate source-defined tests with a newly completed integration run or source availability with marketplace distribution. The final action follows one positive and one empty fixture through the whole bridge.

### Handoffs

**Coach triage.** The earlier broad account of four frameworks made continuity sound desirable without showing state that could actually be resumed. The revised fixture provides contradictory inputs and a declared winner, then distinguishes synchronization from decision memory and policy approval.

**Source checks.** BASE's draft [PR #2](https://github.com/mh0pe/base-v1/pull/2) at `b160e0bc61930cc5b64215638e5eee3828a763cf` contains `tests/satellite-state.test.mjs`. Its TOML says phase 119, in_progress, APPLY; stale JSON says phase 1, complete. The test expects `base_sync_satellite` to prefer TOML, update workspace and project views, and preserve handoff fields. Neighboring cases check zero totals, legacy fallback, absent state, and malformed tables before writes. CARL's [startup fix](https://github.com/mh0pe/carl/pull/2), pinned to `13fb8e276b785da66cb4f64920141800a007a01a`, searches ten ancestor levels and preserves either existing v2 JSON or a legacy v1 manifest. The documentation distinguishes staged proposals from approval.

**Artifact and top edit.** The TOML and JavaScript blocks are selected test source, with omitted setup declared. No end-to-end agent replay or productivity measurement is invented. The piece now ends with an inspectable continuity exercise rather than an organizational self-improvement slogan. BASE's draft status stays in implementation notes, and CARL links identify the fork revision.

### Yarn PnP for Bazel

**Coach triage.** Integrity was previously an architectural promise. The revised article starts with an actual program and the BUILD targets that import and verify its state. Graph agreement, file integrity, runtime boundaries, and remaining validation each have a distinct role.

**Source checks.** [PR #2957](https://github.com/aspect-build/rules_js/pull/2957) is closed and unmerged. Fork head `40014c26323f0280b5f95ce48609b7bf7186f409` contains the fixture README, BUILD, main.js, and integrity manifest used here. The evidence table distinguishes the final 14/14 direct verifier suite, Yarn's own runtime output, an earlier 13/13 Bazel run, and the final full Bazel run stopped after no progress with exit 143. The latter is never described as green. Yarn 3 import/verification does not imply Yarn 3 runtime support. CommonJS, ESM, and linked-layout limits remain explicit.

**Artifact and top edit.** Excerpts preserve the actual APIs and fixture dependencies. The selected `.pnp.cjs` integrity record reproduces the full SHA-512 value, executable flag, and file type from the pinned manifest; its caption declares that the other records are omitted. The article explains that hashes establish consistency with reviewed inputs, not trust in dependency authors. No offensive corruption or bypass procedure is added. The ending identifies the next required evidence: final-revision Bazel execution in the target environment.

### Typed SVG DOM

**Coach triage.** The dependency-ordered contribution story needed a browser-visible behavior to justify its layers. The rewrite follows live width mutation into a bounding-box query, then uses a 3-4-5 line to make distance queries directly checkable.

**Source checks.** The [geometry fixture](https://github.com/lightpanda-io/browser/blob/952a860119da3f48060515679197cf1168fde318/src/browser/tests/element/svg/geometry.html) is pinned to geometry PR head `952a860119da3f48060515679197cf1168fde318`. The fixture's first block changes width 30 to 35; a later block expects bounding-box width 35. Identity, read-only animated values, invalid pathLength assignments, and native-length semantics are in the same file. The selected line assertions preserve the fixture's endpoints and expected midpoint. The seven original review links remain attached to their respective layers.

**Artifact and top edit.** The `$` and `testing` names are explicitly identified as test-harness helpers. No fresh browser run is claimed. The text distinguishes typed DOM/analytic geometry from painting and deterministic fallback metrics from a full shaping engine. The ending derives the next API test sequence from the example rather than repeating “build in layers.”

### AWS Labs MCP

**Coach triage.** Four contribution areas previously competed for the thesis. The rewrite centers inspect/select/extract and makes rendering a deliberate alternative. Transport and browser sessions remain brief related context under their existing section IDs.

**Source checks.** Asset [PR #2658](https://github.com/awslabs/mcp/pull/2658) is closed without merging. The fork baseline is `d30de55bb5bfb962563dca9e7efa4ae482767160`. `server.py`, the README, `test_asset_tools.py`, and the PDF extractor were inspected. The illustrated argument names, default timeouts, permitted timeout range, default file/asset limits, and zero-based indices match the source. The generated test PDF uses two red PNGs of differing dimensions. The displayed test asserts output files exist. Its helper duplicates tool validation/dispatch, while registration is tested separately, so it is not presented as an autonomous end-to-end client run. Integrated slide rendering remains distinct from the fork-only asset tools.

**Artifact and top edit.** Both argument blocks are labeled illustrations; no successful inventory or extraction response is invented. The test excerpt is attributed to the helper-driven test. The ending returns to choosing the representation and verifying the resulting artifact. Operational boundaries are described without adding an approval requirement that the tools do not enforce.

### CDK and jsii

**Coach triage.** The broad platform-feedback survey diluted the most teachable contribution. The revised narrative follows one wrong module path, its correction, and a checker for the relevant documentation/package relationship. Diff, hotswap, and jsii changes are clearly marked as related context.

**Source checks.** [PR #38675](https://github.com/aws/aws-cdk/pull/38675), head `1c596d4ea1db266929c9e275991f3d59d59c7c53`, records the incorrect `jest-cleanup` config path, correct `jest-autoclean` path, export error, directory investigation, and before/after checker output. The checker source confirms fenced-example scanning, export membership, reported locations, and failure on an empty discovery set. The historical 803 count is not treated as a permanent coverage threshold. Bogus-example controls and independent require.resolve checks are attributed to the review. The checker does not execute every documentation example.

**Artifact and top edit.** The incorrect snippet is clearly labeled and followed by the correct one. Command context is packages/aws-cdk-lib, with no invented cdk CLI prefix. The existing section IDs remain preview, iterate, examples, runtime, but their arguments now follow the documentation case. The diagram reflects that focus; related motion is being aligned by the rendering owner.

## Final checks and integration handoff

The prepared revisions were loaded through TypeScript and checked against the source corpus. All nine original section-ID sequences match. Every evidence block has a stable unique ID within its article, a valid paragraph placement, and source IDs present in the article source list. Table rows match column counts. All original source IDs used by motion remain available.

The prose pass removed repeated audit-style disclaimers from openings and captions, retained concrete limitations that change interpretation, and moved general rerun/release notes into implementation notes. It also replaced several broad conclusions with a concrete next experiment. No personal event, elapsed-time claim, successful run, or result was fabricated to satisfy a narrative or measurement quota.

All 32 pinned blob URLs in the nine articles returned HTTP 200 in a read-only availability check. Review URLs were separately inspected for the claims cited above. Availability is a link check, not validation that the underlying implementation currently passes.

The content owner completed materialization into `blog.ts` and introduced `source-summary` for derived tables, keeping exact code as `source-excerpt`. Metadata and visual alignment and full rendering/syndication verification are handled by the integration owners. No scanner, agent-platform validator, browser engine, Bazel build, document server, or CDK/Jest run was executed as part of this editorial review. Historical outputs are the author's published records; source assertions remain source assertions.
