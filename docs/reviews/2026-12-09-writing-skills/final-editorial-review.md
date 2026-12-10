# Final editorial and dependency review

Reviewed December 9, 2026, Pacific. Baseline: `e708d225e5388925edcd030b051c5708aeea008d`.

## Editorial result

No remaining substantive factual blocker was found in the 13 revised articles and the related home, proof, decisions, portfolio, and capability copy reviewed here. The last two teaching gaps are now closed: the Nix article shows its actual command builder, and the Yarn PnP article shows the resolver's actual integrity record. The source corpus now contains **45 evidence blocks**, including 32 in the nine original essays and 13 in the four newer essays.

| Final addition | What the reader can inspect | Source and boundary |
| --- | --- | --- |
| `nix-forwarded-invocation` | The 16-line function constructing `nix develop ... --command ash` with the forwarded argument list. | [Pinned ASH runner](https://github.com/awslabs/automated-security-helper/blob/f42dd57bffc967f3d44e50ab09e20c9f0fc2a87e/automated_security_helper/interactions/run_ash_nix.py). Caption explains the preceding mode rewrite and the constant defined outside the excerpt. This is source, not a newly executed scan. |
| `pnp-resolver-integrity-record` | The complete SHA-512 value, executable flag, and regular-file type for `.pnp.cjs`. | [Pinned fixture manifest](https://github.com/mh0pe/rules_js/blob/40014c26323f0280b5f95ce48609b7bf7186f409/e2e/pnp_zero_install/.pnp.integrity.json). Caption explicitly omits the other records. A matching manifest does not establish that dependency authors are trustworthy. |

The Nix excerpt matches the cached pinned source exactly. Parsing the selected PnP JSON reproduces the source manifest's version and resolver record exactly. AST comparisons confirm that these additions preserve every existing paragraph, section ID, prior evidence block, and unrelated article object. All 45 blocks pass placement, unique-ID, and citation-reference validation. The final page, RSS, Markdown, layout, and full-suite verification belongs to the integration owner.

### Claims checked across surfaces

- **Transpiler:** the article demonstrates real input and output, while the overview distinguishes explicit field mappings, generated-file drift, schemas, and available native validators. It no longer implies one universal validated model or that a version probe validates an artifact.
- **Workspace:** the article's August feature-branch account and the portfolio's later ASH v3.7.0 release statement have different stated time scopes. They do not contradict each other. The inert policy-field limit remains visible in the historical account.
- **Release and adoption status:** BASE remains an open draft; Yarn PnP remains an experimental, closed and unmerged upstream proposal, with its final full Bazel gate unpassed; MCP asset extraction remains fork work, distinct from integrated document rendering.
- **Stronger essays:** the sharding calculation is labeled illustrative rather than a measured speedup. Rust's guard truth table is not presented as proof that 43 targets passed. TurboLean's declaration classifications, theorem scope, and historical coverage receipt remain distinct. Zero-findings records expose missing participation and persisted freshness fields rather than interpreting zero as a clean bill of health.
- **Teaching and source boundaries:** source assertions, historical outputs, summaries, and illustrations retain separate labels. The SVG, editor, handoff, and CDK examples expose concrete state or checks without claiming that those upstream applications were newly executed for this edit.

Remaining limits are explicit in the articles and in [nine-essays.md](nine-essays.md) and [four-essays.md](four-essays.md). This editorial review does not certify all upstream implementations or turn their recorded tests into current runtime evidence.

## Dependency classification

Input: the saved `article_review/npm-audit.json` from this workspace, compared with the baseline and current `package.json` and `package-lock.json`.

Both dependency files are **byte-identical to the baseline**. All 28 reported package entries are preexisting; none was introduced by the writing revision. The counts are **2 critical, 12 high, and 14 moderate**. These are audit package entries, including parent packages whose severity propagates from dependencies, not 28 independent vulnerabilities.

| File | SHA-256 shared by baseline and working copy |
| --- | --- |
| `package.json` | `06763464a0cb16e0b4048599e5ec7c5b72758238fcd95f1d67a1e3ef870c8897` |
| `package-lock.json` | `1e04ec78c337e5c0c08b4f451978600ab405ed9c389a26bf78a80493479ca764` |

### Exact affected package paths

Every row below is preexisting. All are marked as development dependencies in the lockfile except `next`; that classification alone does not establish whether a package is used during the build.

| Audit severity | Installed package path | Locked version |
| --- | --- | --- |
| critical | `node_modules/cross-spawn` | `7.0.6` |
| critical | `node_modules/react-server-dom-webpack` | `19.2.8` |
| high | `node_modules/@cloudflare/vite-plugin` | `1.63.1` |
| high | `node_modules/@remotion/bundler` | `4.0.520` |
| high | `node_modules/@remotion/cli` | `4.0.520` |
| high | `node_modules/@remotion/media` | `4.0.520` |
| high | `node_modules/@remotion/renderer` | `4.0.520` |
| high | `node_modules/@remotion/studio` | `4.0.520` |
| high | `node_modules/@remotion/studio-protocol` | `4.0.520` |
| high | `node_modules/@remotion/studio-server` | `4.0.520` |
| high | `node_modules/miniflare` | `5.20261006.1-alpha` |
| high | `node_modules/undici` | `7.29.1` |
| high | `node_modules/ws` | `8.21.0` |
| high | `node_modules/zod` | `4.4.3` |
| moderate | `node_modules/@typescript-eslint/eslint-plugin` | `8.59.3` |
| moderate | `node_modules/@typescript-eslint/parser` | `8.59.3` |
| moderate | `node_modules/@typescript-eslint/type-utils` | `8.59.3` |
| moderate | `node_modules/@typescript-eslint/typescript-estree` | `8.59.3` |
| moderate | `node_modules/@typescript-eslint/utils` | `8.59.3` |
| moderate | `node_modules/@vercel/og` | `0.8.6` |
| moderate | `node_modules/fast-uri` | `3.1.8` |
| moderate | `node_modules/@typescript-eslint/typescript-estree/node_modules/minimatch` | `10.2.5` |
| moderate | `node_modules/next` | `16.4.2` |
| moderate | `node_modules/satori` | `0.16.0` |
| moderate | `node_modules/terser` | `5.47.1` |
| moderate | `node_modules/typescript-eslint` | `8.59.3` |
| moderate | `node_modules/vinext` | `0.0.50` |
| moderate | `node_modules/wrangler` | `4.149.0` |

The Cloudflare entries propagate through Miniflare, Undici, and ws. The Remotion entries propagate through renderer/Studio packages, ws, and Zod. The TypeScript ESLint entries propagate through its nested minimatch. Vinext's entry propagates through `@vercel/og` to Satori. Those chains explain why one underlying issue can appear on multiple audit rows.

### Effect on this static-site change

The checked [Pages workflow](../../../.github/workflows/pages.yml) builds on Ubuntu 24.04, uploads only `pages-dist`, and deploys it with the GitHub Pages action. The [exporter](../../../tools/export-github-pages.mjs) imports the built worker locally, renders a fixed route manifest through its `fetch` interface, and emits static files. It does not publish an RSC server, an Edge route runtime, or an image-optimization server. Its artifact checks reject the server build directory. The inspected export contains no `.map` files and no `server/` directory.

That deployment shape changes the relevance of the reported findings:

- The critical [React Server Components advisory](https://github.com/advisories/GHSA-xqc2-xf4c-x3h3) concerns a server handling affected RSC requests. The advisory distinguishes applications whose React code does not use a server. The published Pages artifact has no such server endpoint. Build-time RSC use still exists and is not a reason to describe the dependency as patched.
- The critical [cross-spawn advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) and the other cross-spawn findings in the saved audit concern Windows process invocation. The defined Pages build runs on Ubuntu. They remain relevant to Windows development and any changed build environment.
- Next's reported cache, Edge, response-forwarding, and image-optimization issues concern server behaviors absent from this static publication path. Cloudflare preview, Remotion Studio, WebSocket consumers, and other tooling are separate runtime surfaces; publishing the Pages files does not establish those tools are safe to expose.
- [Terser's source-map disclosure advisory](https://github.com/advisories/GHSA-6jpm-p5cq-9q44) remains a baseline tooling issue. No map file was present in the inspected exported artifact. The exporter does not have a blanket `.map` exclusion, so this observation is specific to the inspected output rather than a permanent guarantee.

**Disposition:** no dependency regression or confirmed dependency blocker for this editorial static export was identified. The audit remains open baseline maintenance work. A separate dependency update should address the affected direct packages and their transitive trees, then repeat build and deployment verification. The audit proposes a major Vinext upgrade for its propagated Satori issue, so blindly applying every suggested fix would expand this editorial change into a framework migration.

No dependency file was changed, no advisory was reproduced, and no claim is made that all development or alternative deployment paths are unaffected.

