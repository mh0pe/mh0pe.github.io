import { pressRun } from "./wada-press";
export const motionStorySlugs = [
  "workspace-security", "one-definition-many-agent-tools", "reproducible-security-checks",
  "security-feedback-where-you-work", "handoffs-that-carry-the-work",
  "integrity-bound-yarn-pnp-for-bazel", "typed-svg-dom", "aws-labs-mcp", "cloud-runtime", "zero-findings",
  "slowest-shard", "support-is-a-matrix", "where-the-proof-stops",
  "ash-github-actions", "nix-on-windows",
] as const;
export type MotionStory = typeof motionStorySlugs[number];
export type StoryMoment = "opening" | "middle" | "later" | "ending";
export const storyFrames = { opening: 70, middle: 430, ending: 820 } as const;
export const storyDuration = 901;
export const storyFps = 30;

export type StoryChapter = {
  moment: StoryMoment; section: string; sourceIds: readonly string[];
  frame: number; start: number; end: number; reverseFloor?: number;
  title: string; caption: string; description: string;
  readingCue?: string;
};
// Earlier poses are opt-in: they must retain this chapter's meaning, while the
// authored frame remains the arrival pose and the origin of forward pacing.
export function validatedReverseFloor(chapter: StoryChapter): number | undefined {
  const { start, reverseFloor, frame, end } = chapter;
  return [start, reverseFloor, frame, end].every(Number.isInteger)
    && start >= 0 && reverseFloor! >= start && reverseFloor! < frame && frame < end && end < storyDuration
    ? reverseFloor : undefined;
}
function beat(moment: StoryMoment, section: string, sourceIds: readonly string[], timing?: readonly [number, number, number]) {
  const [frame, start, end] = timing ?? (moment === "opening" ? [70, 0, 250] : moment === "middle" ? [430, 300, 600] : [820, 650, 900]);
  return { moment, section, sourceIds, frame, start, end };
}

export const motionStories: Record<MotionStory, {
  name: string; ink: string; paper: string; material: string; accent: string;
  chapters: readonly StoryChapter[];
}> = {
  "where-the-proof-stops": {
    name: "Follow the program to the edge of the proof", ...pressRun("where-the-proof-stops"),
    chapters: [
      { ...beat("opening", "one-path", ["single-lowering", "shared-evaluator"], [70, 0, 220]), reverseFloor: 0,
        readingCue: "Follow the program across the one translation the theorem talks about.",
        title: "One path for the code and the proof.",
        caption: "The compiler caller and the theorem refer to the same lowering from LCNF to LNIR.",
        description: "An outlined marker travels above a single path from LCNF input through the lowerer to LNIR output. The bracket marks the translation being discussed." },
      { ...beat("middle", "follow-the-calls", ["local-call-count"], [320, 225, 445]), reverseFloor: 225,
        readingCue: "Both examples start with a caller and a helper. Look at what happens at the far end of each chain.",
        title: "The proof follows the calls.",
        caption: "One illustrative chain can qualify. The other has an unaccounted-for callee and stays outside the proof.",
        description: "Two rows show Callers and Helpers. The first ends at a known Leaf, with solid links connecting the chain. The second ends at Unknown, with dashed links and no proof claim." },
      { ...beat("later", "model-boundary", ["call-theorem", "recursion-scope"], [560, 450, 670]), reverseFloor: 450,
        readingCue: "Watch where the comparison stops. The native executable is beyond the marked boundary.",
        title: "The comparison ends at the model.",
        caption: "Under the theorem's conditions, the modeled runs finish with the same value and heap. Native code is outside this result.",
        description: "A bracket highlights modeled source and target runs and their matching value and heap. A dashed vertical boundary separates the native code from the comparison." },
      { ...beat("ending", "keep-the-denominator", ["receipt", "reclassify"], [820, 675, 900]), reverseFloor: 675,
        readingCue: "Read the count beside each bar. The bars have equal length, but their denominators are different.",
        title: "The proof depends on what you count.",
        caption: "Each bar is one named input set in the pinned fork receipt. The small proved share of Batteries is not rounded up.",
        description: "Three proportional bars separate proved, translated without proof, and rejected. Proved counts are 880 of 902 targeted, 48 of 1,805 Std/Init and C2, and 53 of 10,658 Batteries declarations." },
    ],
  },
  "workspace-security": {
    name: "Projects, scope and ownership", ...pressRun("workspace-security"),
    chapters: [
      { ...beat("opening", "plan-first", ["ash-plan"]), reverseFloor: 0, title: "A shared view. Distinct projects.", caption: "Application, service and infrastructure keep their own boundaries inside the wider workspace.", description: "Three project territories sit apart. One amber application finding carries its project and src/api.py address." },
      { ...beat("middle", "local-meaning", ["ash-execution"]), reverseFloor: 300, title: "Scope before action.", caption: "A selected scope does not erase the project a finding belongs to.", description: "A scope frame gathers separate project territories. The amber finding stays attached to Application and src/api.py." },
      { ...beat("ending", "carry-ownership", ["ash-reporting"]), reverseFloor: 750, title: "The address travels with the finding.", caption: "A combined report keeps findings connected to their project and project-relative path.", description: "The same amber finding arrives in the combined report with Application and src/api.py intact. Service and Infrastructure remain separate." },
    ],
  },
  "one-definition-many-agent-tools": {
    name: "One definition, fifteen integrations", ...pressRun("one-definition-many-agent-tools"),
    chapters: [
      { ...beat("opening", "shared-contract", ["ash-integrations"]), reverseFloor: 0, title: "Shared input, native formats.", caption: "The original integration change targeted fifteen platforms. Each backend maps shared input into its own packaging and configuration.", description: "One large diamond-shaped definition is surrounded by fifteen folded editions. Each carries the same diamond mark." },
      { ...beat("middle", "shared-contract", ["ash-agent-guide"]), reverseFloor: 360, title: "Inspect what each adapter changes.", caption: "Shared guidance can travel into different formats. Configuration settings still have explicit mappings and omissions, as the Claude and OpenCode example shows.", description: "Three editions open into document, folder and plugin silhouettes around the shared guidance mark. The mark illustrates shared content, not equivalence of every configuration setting." },
      { ...beat("ending", "validate-output", ["ash-integrations"]), reverseFloor: 650, title: "Generation is not acceptance.", caption: "Each generated form still needs a check against the tool that receives it.", description: "The editions settle beside three different receiving apertures. Generation and validation are visibly separate steps." },
    ],
  },
  "reproducible-security-checks": {
    name: "Known tools, independent inputs", ...pressRun("reproducible-security-checks"),
    chapters: [
      { ...beat("opening", "pin-tools", ["ash-nix"]), reverseFloor: 0, title: "Give the tools a fixed reference.", caption: "A pinned environment makes the executable tools an explicit part of the scan.", description: "A stationary indexed tool plate sits beneath separate Code, Rules and External data inputs." },
      { ...beat("middle", "boundaries", ["ash-nix"]), reverseFloor: 300, title: "Different inputs. Different boundaries.", caption: "Code, rules and external data remain separate from the pinned tool environment.", description: "Code, Rules and External data move independently while the tool plate stays in the same position." },
      { ...beat("ending", "useful-result", ["ash-nix"]), reverseFloor: 650, title: "Be precise about what is fixed.", caption: "Pinning tools does not pin every changing input or guarantee identical results.", description: "The tool plate remains fixed. Three input tracks preserve their separate positions; no identical-result claim is shown." },
    ],
  },
  "security-feedback-where-you-work": {
    name: "Security feedback beside the work", ...pressRun("security-feedback-where-you-work"),
    chapters: [
      { ...beat("opening", "installation", ["ash-packaging"]), reverseFloor: 0, title: "A clear package boundary.", caption: "The installed artifact and its surrounding dependencies are different things to inspect.", description: "A solid package card shows the installed ASH wheel and its contents. A separate dashed box shows the external dependencies." },
      { ...beat("middle", "editor", ["ash-vscode"]), reverseFloor: 360, title: "Bring the finding to the work.", caption: "The same finding docks beside its source line. This is an illustration, not an editor screenshot.", description: "An amber finding moves into the margin beside a marked source line, retaining its file and line address." },
      { ...beat("ending", "outcomes", ["ash-vscode"]), reverseFloor: 650, title: "Preserve the result's meaning.", caption: "Complete, no findings, incomplete, cancelled and unavailable are alternatives, not steps toward success.", description: "Five neutral outcome cards form two rows with no arrows between them. Complete can still have findings; no findings, incomplete, cancelled and unavailable are separate outcomes." },
    ],
  },
  "handoffs-that-carry-the-work": {
    name: "Decisions that survive a handoff", ...pressRun("handoffs-that-carry-the-work"),
    chapters: [
      { ...beat("opening", "decisions", ["carl-decisions"]), reverseFloor: 0, title: "Carry the reason, the state, the next step.", caption: "Why, Now and Next make a handoff useful beyond the conversation that produced it.", description: "A folded packet carries Why, Now and Next across a visible session boundary, with a decision and its reason attached." },
      { ...beat("middle", "state", ["base-state", "carl-startup"]), reverseFloor: 300, title: "Recall what lets the work continue.", caption: "A selected decision keeps its reason attached, without carrying the entire transcript.", description: "The packet folds to bring the current state into view. The decision and its reason remain attached." },
      { ...beat("ending", "learning", ["base-memory"]), reverseFloor: 650, title: "Learning still needs a decision.", caption: "A proposed lesson remains outside the approved guidance until a person reviews it.", description: "The packet unfolds across the session break without losing Why, Now or Next. A proposed lesson stays outside approved guidance." },
    ],
  },
  "integrity-bound-yarn-pnp-for-bazel": {
    name: "Verify inputs before loading", ...pressRun("integrity-bound-yarn-pnp-for-bazel"),
    chapters: [
      { ...beat("opening", "respect-state", ["pnp-review"]), reverseFloor: 0, title: "Relationships meet exact inputs.", caption: "The dependency map and the files it describes approach the same verification boundary.", description: "One file specimen is attached to five numbered checks: content, type, mode, path and membership." },
      { ...beat("middle", "files", ["pnp-review"]), reverseFloor: 300, title: "Identity is more than a filename.", caption: "Content, type, mode, canonical path and membership all belong in the check.", description: "The five numbered inspection rings spread into a cutaway around the same file specimen before loading." },
      { ...beat("ending", "adoption", ["pnp-implementation"]), reverseFloor: 650, title: "Match before loading.", caption: "An illustrative matching input passes; a changed input remains outside. The article links the actual implementation and its limits.", description: "The five numbered checks align around the matching specimen. A changed specimen remains outside the verification boundary." },
    ],
  },
  "typed-svg-dom": {
    name: "Seven layers of the SVG model", ...pressRun("typed-svg-dom"),
    chapters: [
      { ...beat("opening", "foundation", ["svg-types", "svg-values", "svg-collections"]), reverseFloor: 0, title: "Build beneath the picture.", caption: "Seven layers of SVG document-model work. This is an anatomy, not a rendering demonstration.", description: "Seven named strata assemble in dependency order. The foundation layers are highlighted beneath the same letterform." },
      { ...beat("middle", "geometry", ["svg-geometry", "svg-structure", "svg-resources", "svg-text"]), reverseFloor: 360, title: "A value belongs to a living model.", caption: "Geometry and text build on typed values, attributes and collections with specific limits.", description: "The strata spread apart. A value remains connected to its source attribute, while geometry and text metrics stay separate." },
      { ...beat("ending", "review", ["svg-geometry", "svg-text"]), reverseFloor: 650, title: "Keep the capabilities distinct.", caption: "Geometry and fallback text metrics are specific capabilities, not a full browser renderer.", description: "The glass strata align. A geometry outline and a distinct text-metrics strip remain beside the letterform." },
    ],
  },
  "aws-labs-mcp": {
    name: "Four independent agent capabilities", ...pressRun("aws-labs-mcp"),
    chapters: [
      { ...beat("opening", "documents", ["mcp-documents"], [70, 0, 220]), reverseFloor: 0, title: "Keep the useful parts of a document.", caption: "Document content and slide images belong to the same input, with an explicit size limit.", description: "The Documents window is highlighted. Images, Connection and Session remain distinct, unconnected windows. A separate plate represents operator-managed browser infrastructure." },
      { ...beat("middle", "images", ["mcp-assets"], [320, 225, 445]), reverseFloor: 225, title: "Inspect before extracting.", caption: "Inspection inventories images before a caller chooses assets to export. Office inputs use an intermediate PDF; exporting selected image files is a separate operation.", description: "Only the Images window is highlighted. A selected image stays inside its own inspection and extraction frame." },
      { ...beat("later", "transport", ["mcp-transport"], [560, 450, 670]), reverseFloor: 450, title: "Change the entry point, not the tool.", caption: "Local and network interfaces are a deployment choice with their own supported boundaries.", description: "Only the Connection window activates. Local and network ports sit inside that window without joining the other capabilities." },
      { ...beat("ending", "sessions", ["mcp-browser"], [820, 675, 900]), reverseFloor: 675, title: "End the session, keep the foundation.", caption: "A temporary browser session can close without deleting the infrastructure beneath it.", description: "Only the Session window is highlighted. Its temporary aperture closes while the browser-infrastructure plate and other windows remain intact." },
    ],
  },
  "cloud-runtime": {
    name: "A documented import, corrected and checked", ...pressRun("cloud-runtime"),
    chapters: [
      { ...beat("opening", "preview", ["cdk-examples"], [70, 0, 220]), reverseFloor: 0, title: "The documented path fails to resolve.", caption: "The example named aws-cdk-lib/testhelpers/jest-cleanup. The package did not export it, producing ERR_PACKAGE_PATH_NOT_EXPORTED.", description: "The Failure window pairs the documented jest-cleanup path with its package export error. The other windows show the correction, export check and separate runtime work." },
      { ...beat("middle", "iterate", ["cdk-examples"], [320, 225, 445]), reverseFloor: 225, title: "Correct the copied configuration.", caption: "The documented setup path changes to aws-cdk-lib/testhelpers/jest-autoclean, the helper the package actually exports.", description: "The Correction window compares the old jest-cleanup name with the exported jest-autoclean helper. Only this window is highlighted." },
      { ...beat("later", "examples", ["cdk-examples"], [560, 450, 670]), reverseFloor: 450, title: "Check the example against the package.", caption: "The added check resolves documented package paths against package exports. It catches this class of path mismatch without claiming to test every example's behavior.", description: "The Check window aligns testhelpers/jest-autoclean in the documentation with the same package export. The equality mark denotes the matching path." },
      { ...beat("ending", "runtime", ["jsii-cleanup", "jsii-types", "jsii-members", "jsii-bundle"], [820, 675, 900]), reverseFloor: 675, title: "Keep related runtime changes in context.", caption: "The jsii changes cover promise cleanup, type and member lookup, and bundle configuration. Each has its own review, separate from the CDK documentation fix.", description: "The Related work window contains four jsii mechanisms: Promises, Types, Members and Bundle. They provide context and do not represent steps in the import correction." },
    ],
  },
  "zero-findings": {
    name: "Two zeroes, two scan records", ...pressRun("zero-findings"),
    chapters: [
      { ...beat("opening", "same-count", ["ash-coverage"], [70, 0, 220]), reverseFloor: 0, title: "The same number.", caption: "These are illustrative records. Both scans report zero findings.", description: "Scan A and Scan B each show 0 findings. The count alone does not say what either scan covered." },
      { ...beat("middle", "coverage", ["ash-coverage"], [320, 225, 445]), reverseFloor: 225, title: "Read the coverage.", caption: "A ran all three planned checks. B ran two; the infrastructure check never ran.", description: "The two receipts open beneath the unchanged zeroes. A shows 3 of 3 checks ran. B shows 2 of 3, with infrastructure marked Not run." },
      { ...beat("later", "freshness", ["ash-freshness"], [560, 450, 670]), reverseFloor: 450, title: "Check the age of the data.", caption: "One of B's completed checks used dependency data past its age limit. That is different from the check that did not run.", description: "A separate data row shows A within its age limit and B past the limit. B still separately shows missing infrastructure coverage." },
      { ...beat("ending", "decision", ["ash-380", "ash-coverage", "ash-freshness"], [820, 675, 900]), reverseFloor: 675, title: "Carry the difference into the decision.", caption: "Review A within the stated scope. For B, follow up on the gaps or explicitly narrow what you are deciding.", description: "A's receipt ends with Review within scope. B's ends with Follow up. Both retain their original zero findings and the reasons behind the next step." },
    ],
  },
  "slowest-shard": {
    name: "The last worker", ...pressRun("slowest-shard"),
    chapters: [
      { ...beat("opening", "counting", ["ash-balanced-tests"]), reverseFloor: 0, title: "Equal counts, uneven work.", caption: "Each lane gets three test blocks. One lane still has much more work.", description: "The three longest blocks are on the first worker, so the outlined finish line sits much farther away." },
      { ...beat("middle", "placement", ["ash-balanced-tests"]), reverseFloor: 300, title: "Place the long tests first.", caption: "The same blocks move into gentler loads across three workers.", description: "Each worker gets one of the long blocks. Short blocks fill the gaps." },
      { ...beat("ending", "verification", ["ash-balanced-tests"]), reverseFloor: 650, title: "Count what made the move.", caption: "All nine illustrated blocks are still there, once each.", description: "The labels A through I are unchanged even though the assignments are different." },
    ],
  },
  "support-is-a-matrix": {
    name: "A compatibility matrix", ...pressRun("support-is-a-matrix"),
    chapters: [
      { ...beat("opening", "versions", ["esp-bindings-matrix"]), reverseFloor: 0, title: "SDK version is one column.", caption: "The SDK version describes the headers available to the build, not every capability of its target.", description: "The first column separates older and newer versions. Two targets in the newer version can still differ." },
      { ...beat("middle", "targets", ["esp-bindings-matrix"]), reverseFloor: 300, title: "The component and the chip both matter.", caption: "The camera component can be on even when the chip doesn't have the CSI peripheral.", description: "The middle columns show the camera component turned on and the CSI capability present on only one illustrated target." },
      { ...beat("ending", "proof", ["esp-bindings-matrix"]), reverseFloor: 650, title: "Say which builds the check covers.", caption: "A dashed cell marks a combination the example does not check for CSI.", description: "One cell has an included build check. The other rows are marked no CSI check, not failed." },
    ],
  },
  "ash-github-actions": {
    name: "Two jobs and a gate", ...pressRun("ash-github-actions"),
    chapters: [
      { ...beat("opening", "workflow", ["ash-ci-guide", "ash-actions-howto"]), reverseFloor: 0, title: "Scanners stay read-only.", caption: "The job that runs the scanners holds read access. A separate job holds the write permissions.", description: "Three job cards sit in a row: Scan with contents read, Report with two write grants, and SARIF upload with security-events. The Scan card is outlined." },
      { ...beat("middle", "gate", ["ash-ci-guide", "ash-actions-howto"]), reverseFloor: 300, title: "Hold the gate on the command line.", caption: "Findings, missing scanners and stale databases are set where a branch can't edit them.", description: "Three tiles move out of a dashed box labelled .ash.yaml in the branch into a box labelled workflow command line." },
      { ...beat("ending", "sarif", ["ash-actions-howto", "ash-ci-guide"]), reverseFloor: 650, title: "Upload after a failure.", caption: "The scan job fails on findings. The upload job still runs.", description: "The Scan card reads exit 2: findings. A report tile travels along a dashed line from the Scan card to the SARIF upload card." },
    ],
  },
  "nix-on-windows": {
    name: "Two routes to a store path", ...pressRun("nix-on-windows"),
    chapters: [
      { ...beat("opening", "wsl2", ["nix-download", "nixos-wsl"]), reverseFloor: 0, title: "WSL2 runs Linux Nix.", caption: "The supported route runs Linux Nix inside a Linux VM and builds Linux binaries.", description: "The upper lane reads Windows, WSL2, Linux Nix, Linux binary. The Native lane below it is faint." },
      { ...beat("middle", "native", ["nix-16347", "nix-windows-demo"]), reverseFloor: 300, title: "A builder starts on Windows.", caption: "On master, nix.exe starts cmd.exe as the builder and registers what it writes.", description: "The Native lane becomes solid: Windows, nix.exe, cmd.exe. A store path tile slides out from the cmd.exe tile into its own place." },
      { ...beat("ending", "vm", ["nix-windows-demo"]), reverseFloor: 650, title: "Check it in a VM.", caption: "A ValidationOS VM built the demo derivation. Fixed-output derivations, builtin fetches and a sandbox are not there yet.", description: "Both lanes are unchanged. Three dashed tiles appear under the Native lane: fixed-output, builtin fetch, sandbox." },
    ],
  },
};

export function isMotionStory(value: string): value is MotionStory {
  return motionStorySlugs.includes(value as MotionStory);
}

export function chapterForMoment(story: MotionStory, moment: StoryMoment) {
  const chapter = motionStories[story].chapters.find(entry => entry.moment === moment);
  if (!chapter) throw new Error("Missing story moment: " + story + "/" + moment);
  return chapter;
}
