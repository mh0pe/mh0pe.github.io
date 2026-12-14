import type { MotionStory } from "./article-motion";

// Pairs sit in the caption at the beat where the distinction becomes useful.
export const articleReadingNotes = {
  "zero-findings": [
    2,
    "Same headline count",
    "Coverage and freshness",
    "Both receipts still say zero. Scan A can be reviewed within its scope. Scan B needs a follow-up because a check did not run and the dependency data is past its age limit."
  ],
  "where-the-proof-stops": [
    3,
    "Same proof boundary",
    "Corrected count",
    "The Batteries count was corrected from 59 to 53 of 10,658. The intermediate 49 reflects reclassification, not another run. The modeled result and heap comparison still do not cover native execution."
  ],
  "slowest-shard": [
    1,
    "Same nine test pieces",
    "Longest worker lane",
    "Follow the same blocks, A through I, as they move. Watch the longest lane shrink. The historical replay models scheduled test-seconds, not observed CI wall time or passing tests."
  ],
  "support-is-a-matrix": [
    1,
    "Same SDK and component",
    "Different board capability",
    "Compare the two newer-SDK rows. The camera component is on in both, but only one chip has CSI, and this example checks that row. Not tested is not failed; compiling is not running on the board."
  ],
  "typed-svg-dom": [
    1,
    "Same object",
    "New live behavior",
    "In the illustration, the radius changes from 12 to 24 through a live value linked to its attribute. Shape geometry and fallback text metrics are separate capabilities; neither is a complete renderer."
  ],
  "one-definition-many-agent-tools": [
    2,
    "One shared definition",
    "Three example wrappers",
    "The document, folder and plugin keep the same guidance inside. A receiving-tool check tests whether a wrapper is accepted; it does not make the integrations interchangeable."
  ],
  "security-feedback-where-you-work": [
    1,
    "Same finding",
    "Feedback moves to the source",
    "The illustrative result keeps its file and line number as it docks beside line 42. An untrusted workspace stops before execution. Unavailable, cancelled and incomplete are never clean."
  ],
  "workspace-security": [
    2,
    "Same filename",
    "Different project owners",
    "Imagine Application and Service both have src/api.py. The combined report keeps the Application finding attached to its project. A skipped project is not scanned."
  ],
  "reproducible-security-checks": [
    1,
    "Tools pinned in both runs",
    "External database age differs",
    "Imagine two runs using the same pinned tools, one with a newer database and one with an older database. The environment is known; the scan result is not known in advance."
  ],
  "handoffs-that-carry-the-work": [
    2,
    "Same decision and reason",
    "A new session takes over",
    "For example, keep the fallback because older inputs still exist; the next person tests those inputs. The proposed lesson sits outside the approved record until someone reviews it."
  ],
  "integrity-bound-yarn-pnp-for-bazel": [
    2,
    "Same filename and bytes",
    "Different file mode",
    "Two illustrated inputs can look identical. A different mode or unlisted member is enough to stop loading. This example does not extend the experiment beyond its supported scope."
  ],
  "aws-labs-mcp": [
    1,
    "Image discovery",
    "Selected image output",
    "The contact sheet shows what is present; only a deliberate selection becomes an output. Infrastructure in the separate operator-managed pane is not part of that action."
  ],
  "cloud-runtime": [
    2,
    "Documented package path",
    "Checked package export",
    "The corrected Jest configuration names aws-cdk-lib/testhelpers/jest-autoclean. A separate preview can still leave a CloudFormation collection unresolved. Neither check is a deployment."
  ],
  "ash-github-actions": [
    2,
    "Scan job failed",
    "Upload job still runs",
    "The scan job exits non-zero when it finds something. The upload job's condition keeps it alive so those findings reach code scanning. A cancelled run uploads nothing."
  ],
  "nix-on-windows": [
    1,
    "Linux Nix inside WSL2",
    "nix.exe on Windows",
    "Both lanes start on a Windows machine. Only the lower one runs a Windows program as the builder, and on master it builds input-addressed derivations only."
  ]
} as const satisfies Record<MotionStory, readonly [chapter: number, left: string, right: string, note: string]>;
