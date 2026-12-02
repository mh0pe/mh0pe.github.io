import type { PublicUrl } from "./portfolio-v2";
import type { CaseStudyId } from "./portfolio-v2";

/**
 * LinkedIn writing that continues a page's argument. Each page links at most
 * three pieces, chosen by relevance first and then by engagement (reactions,
 * comments, and reactions from larger accounts). Long-form LinkedIn articles
 * are preferred; a shorter post appears only where no long-form article covers
 * the topic or where larger accounts engaged with it.
 */
export interface LinkedInWriting {
  readonly title: string;
  readonly href: PublicUrl;
  readonly kind: "article" | "post";
  readonly published: string;
}

const pulse = (slug: string) => `https://www.linkedin.com/pulse/${slug}/` as PublicUrl;
const post = (activity: string) => `https://www.linkedin.com/feed/update/urn:li:activity:${activity}/` as PublicUrl;

export const linkedinWriting = {
  agentPermissions: { kind: "article", published: "2026-09-25", title: "Your agent's permissions live in the parameters", href: pulse("your-agents-permissions-live-parameters-madison-hope-steiner-cissp-uitpc") },
  workspaceIdentity: { kind: "article", published: "2026-11-08", title: "Why workspace identity must survive every entry point", href: pulse("why-workspace-identity-must-survive-every-entry-point-steiner-cissp-tb5af") },
  durableReport: { kind: "article", published: "2026-10-27", title: "A durable report preserves several kinds of absence", href: pulse("durable-report-preserves-several-kinds-absence-steiner-cissp-lpvbc") },
  generatedFiles: { kind: "article", published: "2026-11-10", title: "Making generated files useful to reviewers", href: pulse("making-generated-files-useful-reviewers-madison-hope-steiner-cissp-gftgf") },
  offlineInputs: { kind: "article", published: "2026-10-09", title: "Two inputs an offline run can verify", href: pulse("two-inputs-offline-run-can-verify-madison-hope-steiner-cissp-bjzkc") },
  scannerAdapter: { kind: "article", published: "2026-11-05", title: "A scanner adapter carries a contract across tools", href: pulse("scanner-adapter-carries-contract-across-tools-steiner-cissp-edsbc") },
  contentCache: { kind: "article", published: "2026-11-22", title: "A content cache is a chain of evidence", href: pulse("content-cache-chain-evidence-madison-hope-steiner-cissp-uhsxf") },
  outputReviewTrail: { kind: "article", published: "2026-10-16", title: "Give output changes a review trail", href: pulse("give-output-changes-review-trail-madison-hope-steiner-cissp-q71sc") },
  scanVerdict: { kind: "article", published: "2026-10-10", title: "What a scan verdict needs to know", href: pulse("what-scan-verdict-needs-know-madison-hope-steiner-cissp-31mqc") },
  workflowPermissions: { kind: "article", published: "2026-11-15", title: "The permission shape of a reusable security workflow", href: pulse("permission-shape-reusable-security-workflow-steiner-cissp-shykf") },
  ciLatency: { kind: "article", published: "2026-11-03", title: "CI latency has more than one clock", href: pulse("ci-latency-has-more-than-one-clock-madison-hope-steiner-cissp-0o3wc") },
  scannerFanOut: { kind: "article", published: "2026-10-20", title: "Designing a scanner fan-out that can be collected honestly", href: pulse("designing-scanner-fan-out-can-collected-honestly-steiner-cissp-jlzfc") },
  testHarness: { kind: "article", published: "2026-11-12", title: "A test harness is a small concurrent system", href: pulse("test-harness-small-concurrent-system-madison-hope-steiner-cissp-mwl7f") },
  windowsPaths: { kind: "article", published: "2026-11-19", title: "Windows paths need more than separator replacement", href: pulse("windows-paths-need-more-than-separator-replacement-steiner-cissp-7ogdf") },
  windowsBuilder: { kind: "article", published: "2026-10-12", title: "Bringing a Windows builder into the build graph", href: pulse("bringing-windows-builder-build-graph-madison-hope-steiner-cissp-apicc") },
  missingDenominator: { kind: "article", published: "2026-10-02", title: "The missing denominator", href: pulse("missing-denominator-madison-hope-steiner-cissp-pgcnc") },
  regressionObjects: { kind: "article", published: "2026-11-26", title: "A regression test should prove it can object", href: pulse("regression-test-should-prove-can-object-madison-hope-steiner-cissp-cx93f") },
  unfinishedAnswers: { kind: "article", published: "2026-11-17", title: "A policy evaluator needs words for unfinished answers", href: pulse("policy-evaluator-needs-words-unfinished-answers-steiner-cissp-p6fcf") },
  policySemantics: { kind: "article", published: "2026-10-29", title: "Keeping policy semantics visible during small refactors", href: pulse("keeping-policy-semantics-visible-during-small-steiner-cissp-1h5kc") },
  transpilerPost: { kind: "post", published: "2026-09-03", title: "How do you make deterministic generation meaningful across 15 agent platforms?", href: post("7501406186035027969") },
  basePortabilityPost: { kind: "post", published: "2026-08-26", title: "Does the intent survive when the repository and runtime change?", href: post("7498401466009694208") },
  carlSeedPost: { kind: "post", published: "2026-08-29", title: "Most portability failures begin before the main program has done anything useful", href: post("7499503660033490944") },
  svgStackPost: { kind: "post", published: "2026-09-07", title: "Can a pull request stack double as an architectural drawing?", href: post("7502772825108148224") },
  svgResourcesPost: { kind: "post", published: "2026-09-15", title: "Why are SVG resources often harder to model than the shapes they style?", href: post("7505709576437043200") },
  documentLoaderPost: { kind: "post", published: "2026-08-27", title: "Sometimes the decisive idea in a document is not written at all", href: post("7498767576055984128") },
  forEachDiffPost: { kind: "post", published: "2026-09-10", title: "How should infrastructure review tools explain a deliberately expressive template construct?", href: post("7503954288172253184") },
  jsiiOwnershipPost: { kind: "post", published: "2026-08-26", title: "Some fixes are small in code and large in the ownership rule they clarify", href: post("7498461774455791616") },
  jsiiLookupPost: { kind: "post", published: "2026-09-01", title: "A performance optimization earns trust when users do not have to learn new behavior", href: post("7500673919973191680") },
  espMatrixPost: { kind: "post", published: "2026-08-30", title: "A compatibility matrix is not paperwork", href: post("7499873619230146560") },
  nixSetEnvPost: { kind: "post", published: "2026-09-11", title: "What becomes possible when a return convention aligns cleanly across callers?", href: post("7504215040619753472") },
} as const satisfies Record<string, LinkedInWriting>;

export type LinkedInWritingId = keyof typeof linkedinWriting;

/** Prose with inline references, rendered as one paragraph of the page's own voice. */
export type LinkedInThreadPart = string | { readonly ref: LinkedInWritingId; readonly text?: string };

export interface LinkedInThread {
  /** Section id the paragraph closes, or "takeaway". */
  readonly at: string;
  readonly parts: readonly LinkedInThreadPart[];
}

const ref = (id: LinkedInWritingId, text?: string) => (text ? { ref: id, text } : { ref: id });

export const articleLinkedInThreads: Readonly<Record<string, readonly LinkedInThread[]>> = {
  "workspace-security": [
    { at: "plan-first", parts: ["The same scoping question returns when an agent drives the scan. A directory handed to a tool is the authority granted to it, which I wrote about on LinkedIn in ", ref("agentPermissions"), "."] },
    { at: "local-meaning", parts: ["I followed that identity further in ", ref("workspaceIdentity"), ": a project's identity has to survive resolution and every step after it, not only the first one."] },
    { at: "carry-ownership", parts: ["A combined report also has to say what did not happen. ", ref("durableReport"), " looks at how an empty export can describe very different runs, including a project that was skipped."] },
  ],
  "one-definition-many-agent-tools": [
    { at: "shared-contract", parts: ["When this work merged, I asked on LinkedIn ", ref("transpilerPost", "how deterministic generation stays meaningful across 15 agent platforms"), "."] },
    { at: "validate-output", parts: ["I wrote more about reviewing that output in ", ref("generatedFiles"), ": each generated file is a view of a decision made somewhere else."] },
    { at: "portability", parts: ["Portability also has a permission side. A tool's authority lives in the parameters each host passes to it, the subject of ", ref("agentPermissions"), "."] },
  ],
  "reproducible-security-checks": [
    { at: "pin-tools", parts: [ref("offlineInputs"), " follows the same idea into offline scans, where the image and the installed tools were prepared before the run began."] },
    { at: "boundaries", parts: ["The adapter boundary has its own version of this question, which I explored in ", ref("scannerAdapter"), ": a scanner's name says an integration exists, not that its tool can be reached."] },
    { at: "useful-result", parts: ["Reuse raises the same discussion. ", ref("contentCache"), " looks at what a consumer needs to know before trusting a cached result."] },
  ],
  "security-feedback-where-you-work": [
    { at: "editor", parts: ["The editor is one more consumer of the report, alongside CLI help and MCP responses. I wrote about keeping all of those surfaces reviewable in ", ref("outputReviewTrail"), "."] },
    { at: "outcomes", parts: ["On LinkedIn, ", ref("scanVerdict"), " walks through the ways a scan can arrive at zero findings and why a verdict should know which one happened."] },
    { at: "trust", parts: ["Permission is a design surface in CI too. ", ref("workflowPermissions"), " looks at what a caller must grant a reusable workflow and what leaves the run."] },
  ],
  "handoffs-that-carry-the-work": [
    { at: "decisions", parts: ["The test I keep applying is the one I described on LinkedIn: ", ref("basePortabilityPost", "does the intent survive when the repository and runtime change"), "?"] },
    { at: "state", parts: ["A related CARL fix seeds its state at session start so hooks work in plugin mode. As I put it then, ", ref("carlSeedPost", "most portability failures begin before the main program has done anything useful"), "."] },
  ],
  "integrity-bound-yarn-pnp-for-bazel": [
    { at: "files", parts: ["I made a similar argument about ASH's caches in ", ref("contentCache"), ": a reusable entry needs its identity and the policy that allowed it, not only its contents."] },
  ],
  "typed-svg-dom": [
    { at: "foundation", parts: ["The next layer is resources. I asked on LinkedIn ", ref("svgResourcesPost", "why SVG resources are often harder to model than the shapes they style"), "."] },
    { at: "review", parts: ["I also wrote about the delivery shape itself, asking whether ", ref("svgStackPost", "a pull request stack can double as an architectural drawing"), "."] },
  ],
  "aws-labs-mcp": [
    { at: "documents", parts: ["As I put it on LinkedIn when the change landed, ", ref("documentLoaderPost", "sometimes the decisive idea in a document is not written at all"), ". It sits in a chart or a diagram."] },
    { at: "sessions", parts: ["I wrote about where that kind of authority actually lives in ", ref("agentPermissions"), "."] },
  ],
  "cloud-runtime": [
    { at: "preview", parts: ["I asked the broader question on LinkedIn: ", ref("forEachDiffPost", "how should infrastructure review tools explain a deliberately expressive template construct"), "?"] },
    { at: "runtime", parts: ["The jsii fixes prompted two short notes: ", ref("jsiiOwnershipPost", "some fixes are small in code and large in the ownership rule they clarify"), ", and ", ref("jsiiLookupPost", "a performance optimization earns trust when users do not have to learn new behavior"), "."] },
  ],
  "slowest-shard": [
    { at: "counting", parts: ["Elapsed time has more than one part as well. ", ref("ciLatency"), " separates the time a job spends waiting for a runner from the time it spends running."] },
    { at: "placement", parts: ["ASH's scan side has a placement problem of its own. ", ref("scannerFanOut"), " separates who owns each piece of work from who may announce the result."] },
    { at: "verification", parts: ["Running shards in parallel also makes the suite ", ref("testHarness", "a small concurrent system"), " with deadlines, processes and cleanup of its own, which I wrote about on LinkedIn."] },
  ],
  "support-is-a-matrix": [
    { at: "targets", parts: ["I ran into the same shape in Nix's Windows support, where ", ref("windowsPaths"), ". A drive, a UNC share and a device root are different capabilities, not different spellings."] },
    { at: "proof", parts: ["While the change was in review I put it this way on LinkedIn: ", ref("espMatrixPost"), "."] },
  ],
  "where-the-proof-stops": [
    { at: "model-boundary", parts: ["Tests make the same kind of claim. ", ref("regressionObjects"), " asks a check to show that it would notice the change it guards."] },
    { at: "keep-the-denominator", parts: ["I first wrote about this habit for test coverage in ", ref("missingDenominator"), ": the first question in a coverage review is what the report counted."] },
  ],
  "zero-findings": [
    { at: "same-count", parts: ["On LinkedIn, ", ref("scanVerdict"), " walks through three ways to arrive at zero: every target read, some targets read, or none."] },
    { at: "coverage", parts: [ref("missingDenominator"), ", also on LinkedIn, makes the coverage version of this argument."] },
    { at: "decision", parts: ["Keeping those distinctions after the run is the subject of ", ref("durableReport"), "."] },
  ],
};

export const caseStudyLinkedInThreads: Readonly<Partial<Record<CaseStudyId, LinkedInThread>>> = {
  "automated-security-helper": { at: "source", parts: ["I also write about this work on LinkedIn: ", ref("outputReviewTrail"), " on how reports, CLI help and MCP responses change together; ", ref("offlineInputs"), " on what an offline scan can check before it starts; and ", ref("testHarness"), " on the parallel test suite."] },
  "cloudformation-guard": { at: "source", parts: ["I write about these evaluator decisions on LinkedIn too: ", ref("unfinishedAnswers"), " covers the four outcomes; ", ref("policySemantics"), " covers membership and replacement behavior; and ", ref("regressionObjects"), " covers how a check shows it would notice a change."] },
  "nix-windows": { at: "source", parts: ["I've written about this work on LinkedIn as well: ", ref("windowsBuilder"), " follows the build example from cmd.exe to a registered executable in the store; ", ref("windowsPaths"), " covers drives, UNC shares and device roots; and a shorter post on the setEnv fix asks ", ref("nixSetEnvPost", "what becomes possible when a return convention aligns cleanly across callers"), "."] },
  "agent-systems": { at: "source", parts: ["Two LinkedIn posts carry the same idea: ", ref("basePortabilityPost", "does the intent survive when the repository and runtime change"), ", and ", ref("carlSeedPost", "most portability failures begin before the main program has done anything useful"), "."] },
};

/** The LinkedIn pieces a page's threads cite, once each, in reading order. */
export function linkedinPieces(threads: readonly LinkedInThread[] | undefined): LinkedInWriting[] {
  const pieces = new Map<string, LinkedInWriting>();
  for (const thread of threads ?? []) {
    for (const part of thread.parts) {
      if (typeof part !== "string") pieces.set(linkedinWriting[part.ref].href, linkedinWriting[part.ref]);
    }
  }
  return [...pieces.values()];
}

export function linkedinHrefs(threads: readonly LinkedInThread[] | undefined): PublicUrl[] {
  const hrefs = (threads ?? []).flatMap((thread) =>
    thread.parts.flatMap((part) => (typeof part === "string" ? [] : [linkedinWriting[part.ref].href])),
  );
  return [...new Set(hrefs)];
}
