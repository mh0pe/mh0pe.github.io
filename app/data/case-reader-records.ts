import type { CaseStudyId, PublicSourceId } from "./portfolio-v2";

// One reviewed change per lead claim. These are editorial choices, not the
// largest or most recent changes in the project's contribution graph.
export const caseReaderRecords = {
  "automated-security-helper": {
    sourceId: "ashPr462",
    label: "Inspect per-project execution in PR #462",
    decision: "I kept each project’s identity with its scan results when ASH combined them into a workspace report.",
    establishes: "The combined report can trace a result back to the project that produced it.",
    limit: "A project label does not tell you whether every planned check ran.",
  },
  "cloudformation-guard": {
    sourceId: "guardPr717",
    label: "Inspect the verdict correction in Guard PR #717",
    decision: "I tested which rule failed and why. A nonzero exit alone could mean that a different rule failed.",
    establishes: "This change corrected cases where the evaluator or reporter could hide a rejection.",
    limit: "Its regression tests cover those cases, not every policy in a rule pack.",
  },
  "nix-windows": {
    sourceId: "nixPr16347",
    label: "Inspect the minimal Windows builder in Nix PR #16347",
    decision: "I split the Windows build path into steps so reviewers could test each one on its own.",
    establishes: "Nix merged my minimal Windows builder in #16347.",
    limit: "The wider runtime, including recursive builds, is usable in my public fork.",
  },
  "agent-systems": {
    sourceId: "carlPr2",
    label: "Inspect session startup in CARL PR #2",
    decision: "I set up CARL’s configuration when a plugin session starts, so its hooks can find their settings on the first run.",
    establishes: "CARL #2 implements that startup behavior in my public fork.",
    limit: "The review covers plugin startup; it doesn’t measure how much time a team saves at handoff.",
  },
} as const satisfies Record<CaseStudyId, {
  sourceId: PublicSourceId; label: string; decision: string; establishes: string; limit: string;
}>;
