import type { PublicSourceId } from "./portfolio-v2";
import { formatDeclarationCount as count, turboLeanEssayPath, turboLeanReceipt } from "./turbolean-evidence";

export type PublicNote = {
  readonly id: string;
  readonly label: string;
  readonly title: string;
  readonly deck: string;
  readonly paragraphs: readonly string[];
  readonly sourceIds: readonly PublicSourceId[];
  readonly essayPath?: string;
  readonly comparison?: {
    readonly title: string;
    readonly rows: readonly { readonly label: string; readonly result: string }[];
    readonly note: string;
  };
};

export const ashEngineeringNotes = [
  {
    id: "image-identity",
    label: "Scan targets",
    title: "A tag is not the thing you scanned.",
    deck: "A container scan should describe the image that was inspected, not the checkout beside it.",
    paragraphs: [
      "A team builds an image locally and scans it under the same tag it uses in a registry. Those two names can point to different builds. If the report identifies the local image with the registry's digest, the findings may be right and the subject of the report wrong.",
      "In Automated Security Helper (ASH), I worked on making a container image a distinct scan target. The scanner can receive a reference, a saved image archive, or an OCI layout. When the scan can identify the image with a digest, a fingerprint for the identified content, it records that identity for the whole run. When it cannot, the submitted reference stays a reference. The report keeps paths inside the image separate from paths in the host checkout.",
      "This gives a reviewer something concrete to reconcile with the build they intend to ship. It does not make every scanner applicable to an image, and a reference is not an offline input. For an offline scan, supply the image itself. The linked changes are on the upstream main branch.",
    ],
    sourceIds: ["ashPr1091", "ashPr1190"],
  },
  {
    id: "finding-history",
    label: "Scan history",
    title: "A missing finding is not necessarily fixed.",
    deck: "Before treating a quieter report as progress, check whether the next run looked in the same place.",
    paragraphs: [
      "On Monday a scanner reports a finding. On Tuesday that row is gone. I would ask whether the scanner evaluated Tuesday's run before asking who fixed it. An outage and a successful change can both remove a row from a report.",
      "I changed ASH's trend logic so that a finding is marked unobserved when its scanner did not evaluate the later run. That is a different answer from an evaluated scanner no longer reporting it, and neither observation independently establishes the cause. The trend reads the most recent compatible stretch of history and says when it had to leave earlier runs out.",
      "The history also needs to represent actual runs. Cancelled runs should not look completed, and a finished scan split across jobs should count as one run after the results come together. These changes let an operator use the trend to decide what to recheck, without asking the chart to certify a fix.",
    ],
    sourceIds: ["ashPr1050", "ashPr1150", "ashPr1197"],
  },
  {
    id: "benchmark-comparison",
    label: "Performance evidence",
    title: "Make the comparison fair before making it a gate.",
    deck: "Benchmark the new build, its parent, and the latest release under the same conditions.",
    paragraphs: [
      "If this week's scan and last week's scan ran on different workers, how much of the timing change belongs to the code? I added a comparison that alternates the current build, the previous commit, and the latest release on one CI runner, with the same fixtures. That gives a reviewer two useful references: what this change did, and how the branch compares with what users can install.",
      "The November 28 workflow run completed the timed comparison and uploaded its results. It is a signal to investigate, not a merge gate or a claim that scanning got faster. I would rather give a reviewer a comparison they can repeat than a threshold they have to trust.",
    ],
    sourceIds: ["ashPr1138", "ashBenchmarkNov28"],
  },
] as const satisfies readonly PublicNote[];

export const publicWorkbenchNotes = [
  {
    id: "turbolean-coverage",
    label: "TurboLean · Public fork",
    title: "A faster checker still needs a receipt.",
    deck: "A compiler can translate a function even when its correctness proof does not cover that function.",
    paragraphs: [
      "I brought the code and proof onto one lowering path, then made the coverage check account for the reachable helpers. The full essay follows that path, shows where the theorem stops, and explains why a better count can be lower.",
      `The receipt is pinned to a fork revision, ${turboLeanReceipt.toolchain}, and named inputs. These are counts for those inputs, not a speed measurement or a proof of the whole compiler.`,
    ],
    essayPath: turboLeanEssayPath,
    comparison: {
      title: "Same toolchain, different inputs",
      rows: turboLeanReceipt.rows.filter(row => row.id !== "stdlib").map(row => ({
        label: row.label, result: `${count(row.proved)} proved out of ${count(row.total)} declarations`,
      })),
      note: "Fork snapshot. Counts reflect what the published coverage receipt classifies as proved for each input set.",
    },
    sourceIds: ["turboLeanCoverage", "turboLeanCallClassification", "turboLeanImporterRecheck", "turboLeanMeasurement", "turboLeanRoadmap"],
  },
  {
    id: "lean-sys-macos",
    label: "lean-sys · Public fork",
    title: "The error path still owns the socket.",
    deck: "On macOS, a setup failure should not leave an open socket behind.",
    paragraphs: [
      "On macOS, accepting a connection and setting close-on-exec are separate operations. My change makes the accepted socket follow the same cleanup as a newly created one: if setting the flag fails, close the socket and preserve the original error for the caller. Linux keeps its atomic flags.",
      "The change does not make the two macOS operations atomic. The implementation is available in my fork, and I submitted it upstream for review.",
    ],
    sourceIds: ["leanSysDarwinCommit", "leanSysDarwinReview"],
  },
] as const satisfies readonly PublicNote[];

export const ashNotesPath = "/work/automated-security-helper/#recent-engineering";
