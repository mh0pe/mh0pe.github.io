import type { PublicUrl } from "./portfolio-v2";
import type { ArticleBlock } from "./article-content";
import { zeroFindings } from "./zero-findings";
import { slowestShard, supportMatrix } from "./new-engineering-essays";
import { turboLeanEssay } from "./turbolean-essay";
import { ashGithubActions, nixOnWindows } from "./search-essays";

export const blogTopics = [
  { id: "security", label: "Security", description: "Checks people can understand and act on." },
  { id: "ai-workflows", label: "AI workflows", description: "Useful tools, shared guidance, and work that survives a handoff." },
  { id: "developer-tools", label: "Developer tools", description: "Clearer feedback where people build and review software." },
  { id: "infrastructure", label: "Infrastructure", description: "Builds with explicit, verifiable inputs." },
  { id: "browser", label: "Browser engineering", description: "Platform capabilities built from the foundations up." },
] as const;

export type BlogTopic = (typeof blogTopics)[number]["id"];
export type DiagramKind = "workspace" | "fan" | "flow" | "layers" | "integrity" | "domains";

export interface ArticleDiagram {
  readonly kind: DiagramKind;
  readonly title: string;
  readonly steps: readonly { readonly label: string; readonly detail: string }[];
  readonly caption: string;
}

export interface ArticleSource {
  readonly id: string;
  readonly label: string;
  readonly href: PublicUrl;
  readonly note?: string;
}

export interface BlogArticle {
  readonly slug: string;
  readonly title: string;
  readonly deck: string;
  readonly topic: BlogTopic;
  readonly tags: readonly string[];
  readonly project: string;
  readonly overview: string;
  readonly intro: readonly string[];
  readonly diagram: ArticleDiagram;
  readonly sections: readonly {
    readonly id: string;
    readonly title: string;
    readonly paragraphs: readonly string[];
    readonly blocks?: readonly ArticleBlock[];
    readonly sources?: readonly string[];
    readonly detail?: { readonly title: string; readonly steps: readonly string[]; readonly caption: string };
  }[];
  readonly takeaway: string;
  readonly implementationNotes: readonly string[];
  readonly sources: readonly ArticleSource[];
  readonly relatedCase?: { readonly label: string; readonly href: string };
  readonly relatedCapability?: { readonly label: string; readonly href: `/capabilities/#capability-${string}` };
  readonly linkedinPost?: { readonly href: PublicUrl; readonly label: string };
}

export const blogArticles: readonly BlogArticle[] = [
  {
    slug: "workspace-security",
    title: "What belongs in a workspace security plan?",
    deck: "A missing folder, two projects called api, and the difference between displaying a policy and applying it.",
    topic: "security",
    tags: [
        "Project ownership",
        "Workspace orchestration",
        "Reporting"
    ],
    project: "Automated Security Helper",
    overview: "Follow a small workspace from folder resolution to a project-aware report, including the checks that must stop an incomplete plan.",
    intro: [
        "Suppose a workspace contains services/api and tools/api. Both projects report a finding in src/config.py. A combined report that keeps only api and the filename has already lost information: the reader cannot tell which project needs the change. If one folder was never cloned, the same report can also hide that an entire project was absent.",
        "My ASH workspace work separates those questions into planning, execution, and reporting. The small workspace below follows the August 2026 workspace-mode reviews. Its folder names are illustrative; the planning behavior comes from the implementation and its recorded CLI checks."
    ],
    diagram: {
        kind: "workspace",
        title: "Together in the report. Distinct in the work.",
        steps: [
            {
                label: "Application",
                detail: "Its own directory and configuration."
            },
            {
                label: "Service",
                detail: "Its own checks and findings."
            },
            {
                label: "Infrastructure",
                detail: "Its own policy and result."
            },
            {
                label: "Shared report",
                detail: "Project identity travels with every finding."
            }
        ],
        caption: "An illustrative three-project workspace. The shared view combines results without making the projects one undifferentiated scan."
    },
    sections: [
        {
            id: "plan-first",
            title: "Resolve the folders before starting a scanner.",
            paragraphs: [
                "A .code-workspace file supplies the folders. Paths resolve relative to that file. ASH ignores its settings block, because editor settings do not define ASH policy. This small example gives the planner two distinct paths whose last directory name happens to be the same.",
                "The planning command makes the proposed scope inspectable. In the first planning contribution, --dry-run was mandatory: execution had not landed, so a workspace command without it refused instead of falling through to a single-directory scan. That historical detail matters when reading or reproducing the original review.",
                "A missing or unreadable folder normally stops planning with exit 2. The operator can explicitly allow those two conditions, but the skipped project and its reason remain in the plan payload. An empty folder list, overlapping projects, or incompatible scanner pins still refuses. A downstream report cannot recover a scope decision that existed only in terminal output."
            ],
            sources: [
                "ash-plan"
            ],
            blocks: [
                {
                    id: "workspace-folders",
                    kind: "code",
                    language: "json",
                    title: "An illustrative workspace file",
                    code: `{
  "folders": [
    { "path": "services/api" },
    { "path": "tools/api" }
  ]
}`,
                    caption: "Illustrative contents of my-project.code-workspace. The paths are examples, not a captured scan.",
                    provenance: "illustrative",
                    sourceIds: [
                        "ash-plan"
                    ],
                    afterParagraph: 0
                },
                {
                    id: "workspace-plan-command",
                    kind: "code",
                    language: "bash",
                    title: "The documented planning invocation",
                    code: `ash --workspace ./my-project.code-workspace --dry-run`,
                    caption: "Command from the planning review. It resolves the proposed work without scanning it.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "ash-plan"
                    ],
                    afterParagraph: 1
                },
                {
                    id: "workspace-plan-decisions",
                    kind: "table",
                    title: "What the recorded planning checks distinguish",
                    columns: [
                        "Condition",
                        "Recorded behavior",
                        "Operator choice"
                    ],
                    rows: [
                        [
                            "Folder missing or unreadable",
                            "Refuse with exit 2",
                            "--allow-missing-projects records a skip and reason"
                        ],
                        [
                            "Nested or duplicate project scope",
                            "Refuse with exit 2",
                            "Correct the workspace definition"
                        ],
                        [
                            "Incompatible scanner version constraints",
                            "Refuse and name both constraints",
                            "Resolve the version disagreement"
                        ]
                    ],
                    caption: "Condensed results from the CLI verification recorded in PR #460.",
                    provenance: "recorded-output",
                    sourceIds: [
                        "ash-plan"
                    ],
                    afterParagraph: 2
                }
            ]
        },
        {
            id: "local-meaning",
            title: "Carry the project identity into the result.",
            paragraphs: [
                "For this example, the relative paths produce the keys services-api and tools-api. A configured project name remains a display label. It is not the lookup key, and it cannot safely become the directory name for output. Keeping those roles separate lets two teams use the same human name without making their findings indistinguishable.",
                "Execution then gives each project its own orchestrator, resolved configuration, and output tree. The intended comparison is concrete: scan services/api alone, then as part of the workspace, and compare that project's findings and verdict under the same policy. Adding a second project should not quietly change the first project's scanner settings.",
                "The aggregate needs both the project key and the project-relative location. A row naming services-api and src/config.py still points back to one source tree. Report formats express that dimension differently, including separate project results where the format requires them. Aggregation therefore changes presentation while retaining the information needed to locate and interpret the original finding."
            ],
            sources: [
                "ash-plan",
                "ash-execution",
                "ash-reporting"
            ]
        },
        {
            id: "carry-ownership",
            title: "A policy in the plan still needs an execution test.",
            paragraphs: [
                "The reporting contribution exposed an unfinished boundary. At its recorded revision, workspace.suppressions, workspace.ignore_paths, and workspace.additional_scanners parsed, validated, and appeared in the dry-run plan, but did not reach scanners. The severity ceiling, max_severity_threshold, was wired separately. Treating all four as implemented because they appeared in a schema would have overstated the feature.",
                "The missing connection was the handoff into each orchestrator's resolved configuration. The review identifies that dependency explicitly and warns against merging those inert fields into main. It is a useful counterexample to a plan that merely looks complete: showing a setting establishes what the operator requested, while a controlled scan establishes whether it changed execution.",
                "For a workspace integration, I would start acceptance checks with these same two projects. Remove one and inspect the refusal or recorded skip. Give both a finding at the same relative filename and follow each back to its source. Then change one policy value and verify the relevant scanner behavior. Those checks ask whether the shared view still tells the truth about each project."
            ],
            sources: [
                "ash-reporting"
            ]
        }
    ],
    takeaway: "Make scope inspectable, preserve project identity, and verify that a displayed policy reaches execution before treating it as enforced.",
    implementationNotes: [
        "The workspace example is illustrative. PR #460 records the planning behavior; #462 covers execution; #478 covers reporting and the stated policy gap.",
        "All three linked reviews merged into feat/workspace-mode-phase0-path-space. Their merge status does not establish a default-branch release.",
        "The policy limitation is scoped to the #478 revision, 2325011b415c4b01890f5de92a160d88cf545e0c; this article does not infer the status of later wiring."
    ],
    sources: [
        {
            id: "ash-plan",
            label: "ASH #460: workspace planning, refusals, and recorded CLI checks",
            href: "https://github.com/awslabs/automated-security-helper/pull/460",
            note: "Planning head: 85e210281e256a853501b8a1d751c963f245efd3."
        },
        {
            id: "ash-execution",
            label: "ASH #462: per-project execution",
            href: "https://github.com/awslabs/automated-security-helper/pull/462"
        },
        {
            id: "ash-reporting",
            label: "ASH #478: reporting and explicitly unfinished policy wiring",
            href: "https://github.com/awslabs/automated-security-helper/pull/478",
            note: "Feature-branch implementation, including the three inert policy fields documented in the review."
        }
    ],
    relatedCase: {
        label: "The full Automated Security Helper project story",
        href: "/work/automated-security-helper/"
    }
},
  {
    slug: "one-definition-many-agent-tools",
    title: "One ASH definition, two different agent configurations",
    deck: "Follow the original MCP input through Claude and OpenCode, then separate generation checks from evidence that a platform accepts the result.",
    topic: "ai-workflows",
    tags: [
        "Agent integration",
        "Shared contracts",
        "Portability"
    ],
    project: "Automated Security Helper",
    overview: "A concrete walkthrough of field mapping, omitted settings, and the different guarantees supplied by drift checks, schemas, and native validators.",
    intro: [
        "ASH starts the same MCP server in Claude and OpenCode, but their configuration files express that launch differently. Claude keeps the executable and arguments in separate fields under mcpServers. OpenCode wants a command array under mcp, with a different environment key. Maintaining both files by hand would repeat the launch details while hiding the conversion rules.",
        "I built an agent-integration transpiler to generate those native packages from shared source. The original contribution, PR #331 at commit 38cc755, described fifteen platforms and pinned ASH v3.4.0. Following that revision's Claude and OpenCode files shows where one definition can stay shared and where an adapter needs to make a choice."
    ],
    diagram: {
        kind: "fan",
        title: "Follow one launch definition through two adapters.",
        steps: [
            {
                label: "Define",
                detail: "Shared launch JSON and typed manifest metadata."
            },
            {
                label: "Adapt",
                detail: "Claude preserves the shape; OpenCode maps fields."
            },
            {
                label: "Check",
                detail: "Drift, schema, and native acceptance supply different evidence."
            }
        ],
        caption: "The original contribution covered fifteen platforms. This example follows two outputs at the same historical revision."
    },
    sections: [
        {
            id: "shared-contract",
            title: "Start with the server launch, then inspect both outputs.",
            paragraphs: [
                "The shared mcp.json describes one server named ash. uvx obtains the pinned ASH package and runs ash mcp. FASTMCP_LOG_LEVEL belongs to the child process environment. The timeout and disabled fields are part of this input too, so a conversion needs to make their treatment visible. This file is only the launch portion of the integration; manifests, skill text, commands, and references live beside it.",
                "Claude's backend selects the mcpServers format and writes .mcp.json. Its builder reads the shared JSON unchanged. The committed Claude output therefore contains the same server object, including timeout and disabled. The adapter still has work to do elsewhere in the package, but this particular file is an identity mapping.",
                "OpenCode's backend selects opencode_embedded and writes opencode.json. The generated file moves the server under mcp, combines the executable and arguments, renames env to environment, and adds type: local. The actual builder makes those decisions in a small dictionary transformation rather than scattering them through a text template.",
                "Two settings deserve closer attention. The builder hardcodes enabled to true, which agrees with this input's disabled: false but does not implement a general inversion of disabled. It omits timeout. A syntactically valid OpenCode file therefore does not prove that every possible source setting was preserved. This is the adapter's documented boundary at the cited revision."
            ],
            sources: [
                "ash-base-mcp",
                "ash-claude-output",
                "ash-opencode-output",
                "ash-mcp-builder"
            ],
            blocks: [
                {
                    id: "transpiler-shared-input",
                    kind: "code",
                    language: "json",
                    title: "The original shared MCP input",
                    code: `{
  "mcpServers": {
    "ash": {
      "command": "uvx",
      "args": [
        "--from=git+https://github.com/awslabs/automated-security-helper@v3.4.0",
        "ash",
        "mcp"
      ],
      "env": { "FASTMCP_LOG_LEVEL": "ERROR" },
      "timeout": 120000,
      "disabled": false
    }
  }
}`,
                    caption: "Shared transpiler/_base/mcp.json at the original PR revision. Whitespace is condensed; values are unchanged.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "ash-base-mcp"
                    ],
                    afterParagraph: 0
                },
                {
                    id: "transpiler-claude-output",
                    kind: "code",
                    language: "python",
                    title: "Why Claude receives the same JSON",
                    code: `MCP = MCPConfig(
    format="mcpServers",
    path=".mcp.json",
)

def mcp_mcpServers(m: Manifest, base_dir: Path) -> dict:
    return json.loads((base_dir / "mcp.json").read_text())`,
                    caption: "Two source excerpts: Claude's backend selection and its shared format builder. The generated plugins/claude/.mcp.json retains the input object above.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "ash-claude-backend",
                        "ash-mcp-builder",
                        "ash-claude-output"
                    ],
                    afterParagraph: 1
                },
                {
                    id: "transpiler-opencode-output",
                    kind: "code",
                    language: "json",
                    title: "The committed OpenCode output",
                    code: `{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "ash": {
      "type": "local",
      "command": [
        "uvx",
        "--from=git+https://github.com/awslabs/automated-security-helper@v3.4.0",
        "ash",
        "mcp"
      ],
      "environment": { "FASTMCP_LOG_LEVEL": "ERROR" },
      "enabled": true
    }
  }
}`,
                    caption: "Committed plugins/opencode/opencode.json at the same revision as the shared input.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "ash-opencode-output"
                    ],
                    afterParagraph: 2
                },
                {
                    id: "transpiler-opencode-builder",
                    kind: "code",
                    language: "python",
                    title: "The field mapping in the builder",
                    code: `mcp = {
    server_name: {
        "type": "local",
        "command": [server_cfg["command"]] + server_cfg.get("args", []),
        "environment": server_cfg.get("env", {}),
        "enabled": True,
    }
    for server_name, server_cfg in base.items()
}`,
                    caption: "Excerpt from mcp_opencode_embedded(). The surrounding function reads mcpServers and returns the schema URL plus this mcp object.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "ash-mcp-builder"
                    ],
                    afterParagraph: 2
                },
                {
                    id: "transpiler-setting-map",
                    kind: "table",
                    title: "Which settings survive this conversion?",
                    columns: [
                        "Shared input",
                        "Claude",
                        "OpenCode"
                    ],
                    rows: [
                        [
                            "command + args",
                            "Separate fields",
                            "One command array"
                        ],
                        [
                            "env",
                            "env",
                            "environment"
                        ],
                        [
                            "disabled: false",
                            "Preserved",
                            "enabled: true, hardcoded"
                        ],
                        [
                            "timeout: 120000",
                            "Preserved",
                            "Omitted by this builder"
                        ]
                    ],
                    caption: "Mapping derived from the two source builders. The last two rows limit claims about general semantic equivalence.",
                    provenance: "source-summary",
                    sourceIds: [
                        "ash-mcp-builder"
                    ],
                    afterParagraph: 3
                }
            ]
        },
        {
            id: "validate-output",
            title: "Ask which question each check answers.",
            paragraphs: [
                "A generated file can be current and wrong. The drift check rebuilds into temporary directories and compares bytes with committed output. That catches a stale generated copy. Structural checks then parse files and check expected paths. Schema validation adds constraints from the target format. These checks address different failures, so a passing drift check cannot stand in for the others.",
                "The implementation also has different strengths of native checks. Claude's smoke function invokes claude plugin validate when the CLI is available. OpenCode's function parses its configuration and probes opencode --version; external JSON Schema validation is separate. A version response proves that a CLI starts, not that it loaded this generated file. An absent CLI can be reported as skipped, which must stay visible in a validation summary.",
                "The original model is narrower than a universal validated definition. Manifest is a frozen Python dataclass with explicit checks; the MCP input is loaded as a dictionary. Generated Pydantic models validate selected output families, including MCPB and Amazon Q. OpenCode uses a schema in that validation mapping. Each layer earns its own claim."
            ],
            sources: [
                "ash-orchestrator",
                "ash-validator",
                "ash-claude-backend",
                "ash-opencode-backend",
                "ash-core"
            ],
            blocks: [
                {
                    id: "transpiler-validation-scope",
                    kind: "table",
                    title: "Validation evidence has a scope",
                    columns: [
                        "Check",
                        "Establishes",
                        "Does not establish"
                    ],
                    rows: [
                        [
                            "Rebuild and byte comparison",
                            "Committed output matches the generator",
                            "Target validity"
                        ],
                        [
                            "JSON and schema checks",
                            "The encoded structural constraints hold",
                            "Runtime behavior or complete setting preservation"
                        ],
                        [
                            "claude plugin validate",
                            "Native artifact validation, when actually run",
                            "A successful ASH scan"
                        ],
                        [
                            "opencode --version",
                            "CLI availability",
                            "Acceptance of opencode.json"
                        ]
                    ],
                    caption: "The purpose and limits of each implemented check, as defined in the pinned source.",
                    provenance: "source-summary",
                    sourceIds: [
                        "ash-orchestrator",
                        "ash-validator",
                        "ash-claude-backend",
                        "ash-opencode-backend"
                    ],
                    afterParagraph: 1
                }
            ]
        },
        {
            id: "portability",
            title: "Make the next shared change easy to inspect.",
            paragraphs: [
                "A useful maintenance exercise is to change FASTMCP_LOG_LEVEL in the shared file, regenerate, and inspect both outputs. Claude should change env; OpenCode should change environment. Then run the applicable structural, schema, and native checks, preserving passes, failures, and skips separately. That exercise tests a specific promise without assuming all platforms expose identical controls.",
                "The validator regression test adds another practical distinction. It uses a fake artifact validator to ensure that an error about a missing input file is a hard failure, while a missing validator executable is a skip. Conflating those cases would turn a broken package into apparently successful validation. The portability benefit is that a maintainer can follow a change from shared source, through an explicit adapter, to evidence about the resulting package."
            ],
            sources: [
                "ash-validator-tests"
            ]
        }
    ],
    takeaway: "Trace a real setting through each adapter, document what is omitted, and keep drift, schema, native validation, and runtime behavior separate in the evidence.",
    implementationNotes: [
        "All displayed launch artifacts use PR #331's original v3.4.0 input at commit 38cc755ce571ee29ddd25054b605709cbd8b6f51.",
        "The original review described fifteen platforms. Backend directory counts also include generic artifacts and are not a current platform census.",
        "No platform CLI or scanner was executed to produce this walkthrough. Source-defined tests and historical artifacts are labeled accordingly."
    ],
    sources: [
        {
            id: "ash-integrations",
            label: "ASH #331: original agent-integration contribution",
            href: "https://github.com/awslabs/automated-security-helper/pull/331"
        },
        {
            id: "ash-agent-guide",
            label: "Original agent-integration source and installation guide",
            href: "https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/README.md"
        },
        {
            id: "ash-base-mcp",
            label: "Shared MCP launch input at the original revision",
            href: "https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/_base/mcp.json"
        },
        {
            id: "ash-claude-output",
            label: "Committed Claude .mcp.json",
            href: "https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/plugins/claude/.mcp.json"
        },
        {
            id: "ash-opencode-output",
            label: "Committed OpenCode configuration",
            href: "https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/plugins/opencode/opencode.json"
        },
        {
            id: "ash-mcp-builder",
            label: "MCP format builders and exact field mapping",
            href: "https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/mcp_builders.py"
        },
        {
            id: "ash-claude-backend",
            label: "Claude backend and native validator invocation",
            href: "https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/backends/claude/__init__.py"
        },
        {
            id: "ash-opencode-backend",
            label: "OpenCode backend and version probe",
            href: "https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/backends/opencode/__init__.py"
        },
        {
            id: "ash-core",
            label: "Manifest dataclass and backend contracts",
            href: "https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/core.py"
        },
        {
            id: "ash-validator",
            label: "Structural, schema, and selected Pydantic output validation",
            href: "https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/validate.py"
        },
        {
            id: "ash-orchestrator",
            label: "Rebuild and drift checking",
            href: "https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/orchestrator.py"
        },
        {
            id: "ash-validator-tests",
            label: "Regression tests distinguishing validator failure from missing CLI",
            href: "https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/tests/test_invoke_validator_hard_fails.py"
        }
    ],
    relatedCase: {
        label: "How this fits into Automated Security Helper",
        href: "/work/automated-security-helper/"
    }
},
  {
    slug: "reproducible-security-checks",
    title: "Four missing scanners became one. What did Nix change?",
    deck: "A recorded ASH comparison shows why pinned executables improve coverage, and why they still do not freeze every input to a scan.",
    topic: "security",
    tags: [
        "Reproducibility",
        "Toolchains",
        "Operational clarity"
    ],
    project: "Automated Security Helper",
    overview: "Use a same-host comparison to separate tool availability, Python environment conflicts, and a live vulnerability database.",
    intro: [
        "On one recorded fixture, ASH local mode reported four scanners as MISSING: cdk-nag, cfn-nag, grype, and syft. Running the same tree on the same host with Nix mode reduced that list to cdk-nag. That comparison is the concrete result in my Nix contribution. It shows three checks becoming available; it does not by itself show that the code became safer.",
        "I added --mode nix to supply a pinned scanner environment before ASH performs its ordinary local scan. The September 2026 contribution made the toolchain an explicit input. Getting that environment to work also exposed two dependencies a list of executable versions would miss: Python's import path and Grype's vulnerability database."
    ],
    diagram: {
        kind: "flow",
        title: "Known tools. An ordinary scan. An explainable result.",
        steps: [
            {
                label: "Pinned environment",
                detail: "Tool versions and executable names are defined."
            },
            {
                label: "ASH execution",
                detail: "The scan runs with the supplied toolchain."
            },
            {
                label: "Result and coverage",
                detail: "Findings and participating checks are interpreted together."
            }
        ],
        caption: "The pinned environment supplies tools; ASH still owns the scan. Tool availability and finding counts are different parts of the result."
    },
    sections: [
        {
            id: "pin-tools",
            title: "Change the environment while keeping the scan comparable.",
            paragraphs: [
                "The useful comparison holds the host and source tree fixed while changing how the tools arrive. Local mode depends on the environment already present. Nix mode enters nix develop with flake inputs locked by hash, then re-executes ASH as a local scan. The outer mode supplies executables; it does not introduce another scanning engine.",
                "The invocation forwards the caller's arguments and rewrites only --mode. That keeps source selection, scanner options, and other flags from disappearing during reconstruction. Unlike a container, the development shell does not remap the filesystem, so there is no need to translate the caller's paths into a second directory layout.",
                "The remaining cdk-nag gap explains the limit of the comparison. That scanner launches Python from ASH's own environment. Supplying external commands on PATH does not replace that environment. The recorded run had nine of ten scanners participating, and its CI assertion deliberately separated cdk-nag from the tools this mode actually supplies."
            ],
            sources: [
                "ash-nix",
                "ash-nix-runner"
            ],
            blocks: [
                {
                    id: "nix-local-comparison",
                    kind: "table",
                    title: "Same host and fixture, as recorded in the review",
                    columns: [
                        "Execution mode",
                        "Scanners reported MISSING",
                        "What changed"
                    ],
                    rows: [
                        [
                            "--mode local",
                            "cdk-nag, cfn-nag, grype, syft",
                            "Four unavailable scanners"
                        ],
                        [
                            "--mode nix",
                            "cdk-nag",
                            "cfn-nag, grype, and syft became available"
                        ]
                    ],
                    caption: "Historical comparison from ASH PR #508. This table concerns scanner participation, not finding counts or scan speed.",
                    provenance: "recorded-output",
                    sourceIds: [
                        "ash-nix"
                    ],
                    afterParagraph: 0
                },
                {
                    id: "nix-forwarded-invocation",
                    kind: "code",
                    language: "python",
                    title: "The inner scan receives the forwarded argument list",
                    code: "def build_nix_command(\n    flake_ref: str,\n    inner_args: List[str],\n    nix_executable: str,\n) -> List[str]:\n    \"\"\"Assemble the `nix develop ... --command ash ...` invocation.\"\"\"\n    return [\n        nix_executable,\n        \"--extra-experimental-features\",\n        _EXPERIMENTAL_FEATURES,\n        \"develop\",\n        flake_ref,\n        \"--command\",\n        \"ash\",\n        *inner_args,\n    ]\n",
                    caption: "The command builder from the pinned runner. Its caller supplies inner_args after rewrite_mode_args replaces the mode with local. _EXPERIMENTAL_FEATURES is defined as \"nix-command flakes\"; imports and the caller are omitted.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "ash-nix-runner"
                    ],
                    afterParagraph: 1
                }
            ]
        },
        {
            id: "boundaries",
            title: "A pinned binary can still have the wrong surroundings.",
            paragraphs: [
                "The shell initially introduced a Python conflict. Nix's setup hooks assembled a PYTHONPATH containing scanner dependencies, including a pydantic extension built for Python 3.14. ASH used another interpreter. Inheriting that path made its import fail before scanning began. The fix was to unset PYTHONPATH for the inner ASH process; the Nix-wrapped scanner executables already carry their own import paths.",
                "Grype revealed a different missing input. Its executable was present, but the vulnerability database was absent. Its error identified that gap directly. The offline setting that prevents scanners from fetching replacement tools also prevents this database download. I made the shell seed Grype's database on first entry and report that action.",
                "That database remains live data. Pinning the flake does not freeze the vulnerability information Grype reads later. A changed finding set can come from the source, rules, database, or toolchain, and a reproducibility claim should identify which of those inputs it actually controls. If Nix itself is absent, the requested mode refuses with an actionable message rather than silently reverting to the host environment."
            ],
            sources: [
                "ash-nix",
                "ash-nix-flake"
            ],
            blocks: [
                {
                    id: "nix-grype-database",
                    kind: "output",
                    title: "An executable was present, but its data was not",
                    text: `failed to load vulnerability db: database does not exist`,
                    caption: "Grype error recorded in the contribution. The distinction is ERROR versus MISSING: obtaining the executable was only one dependency.",
                    provenance: "recorded-output",
                    sourceIds: [
                        "ash-nix"
                    ],
                    afterParagraph: 1
                }
            ]
        },
        {
            id: "useful-result",
            title: "Report what was exercised, then use the comparison carefully.",
            paragraphs: [
                "The flake defines Linux and macOS outputs for x86-64 and ARM, but the reported local nix flake check ran on x86_64-linux. The other three outputs were pinned and assigned to the CI matrix, not locally verified in that record. The review also says that a Nix-versus-container comparison of finding sets was not run. Those limits keep the measured result from expanding into an unsupported cross-platform equivalence claim.",
                "For an adopter, the useful first experiment is to keep one source revision and scanner selection fixed, run both environments, and compare participation before comparing findings. Save the tool versions and database state alongside each report. If a scanner appears in one run but not the other, a lower finding count is not yet a meaningful improvement.",
                "An explicit environment earns its maintenance cost by making these failures distinguishable. The four-to-one result identifies which missing tools the flake supplied. The Python failure points to an import-path interaction; the Grype failure points to data outside the lock. Each observation leaves an answerable question for the next person comparing two runs."
            ],
            sources: [
                "ash-nix"
            ]
        }
    ],
    takeaway: "Compare scanner participation before findings, and record the toolchain and changing database inputs separately.",
    implementationNotes: [
        "The same-host comparison is reported in PR #508 at f42dd57bffc967f3d44e50ab09e20c9f0fc2a87e. It was not rerun for this article.",
        "The recorded end-to-end scan had nine of ten scanners participating. cdk-nag remained an ASH Python-environment concern.",
        "Only x86_64-linux had a locally reported flake check. The review does not claim a completed Nix-versus-container finding comparison."
    ],
    sources: [
        {
            id: "ash-nix",
            label: "ASH #508: measured comparison, implementation decisions, and verification limits",
            href: "https://github.com/awslabs/automated-security-helper/pull/508"
        },
        {
            id: "ash-nix-runner",
            label: "Pinned Nix re-execution implementation",
            href: "https://github.com/awslabs/automated-security-helper/blob/f42dd57bffc967f3d44e50ab09e20c9f0fc2a87e/automated_security_helper/interactions/run_ash_nix.py"
        },
        {
            id: "ash-nix-flake",
            label: "Pinned scanner development shell",
            href: "https://github.com/awslabs/automated-security-helper/blob/f42dd57bffc967f3d44e50ab09e20c9f0fc2a87e/flake.nix"
        }
    ],
    relatedCase: {
        label: "The Automated Security Helper project story",
        href: "/work/automated-security-helper/"
    }
},
  {
    slug: "security-feedback-where-you-work",
    title: "A security finding has to reach the Problems panel",
    deck: "A captured three-finding SARIF report makes the editor integration testable, including the cases where an empty panel would be misleading.",
    topic: "developer-tools",
    tags: [
        "Developer experience",
        "Editor feedback",
        "Release engineering"
    ],
    project: "Automated Security Helper",
    overview: "Trace a real report through parsing and diagnostics, then distinguish a clean scan from a missing executable, stale report, or coverage gap.",
    intro: [
        "The fixture has three findings, all on line 2 of planted_secret.py. If the editor shows an empty Problems panel after reading that report, the integration has failed even if the command exited and a SARIF file exists. That is the observable result at the center of my ASH VS Code work.",
        "I built the extension to invoke ASH and translate its reports into diagnostics. It ships no scanner or rules of its own. A captured positive fixture, an empty-results control, and explicit scan statuses make that translation checkable from the command's result through to the editor's display."
    ],
    diagram: {
        kind: "flow",
        title: "A familiar way in. The same work underneath.",
        steps: [
            {
                label: "Install",
                detail: "A package shape that fits the operating system."
            },
            {
                label: "Run ASH",
                detail: "One command and scanning contract."
            },
            {
                label: "Read findings",
                detail: "Structured results preserve the scan's meaning."
            },
            {
                label: "Act in the editor",
                detail: "The finding appears beside the work it concerns."
            }
        ],
        caption: "The package and editor are entry points around the same scanner: familiar ways to install, run, and act on its findings."
    },
    sections: [
        {
            id: "installation",
            title: "First establish which program the editor will run.",
            paragraphs: [
                "An executable called ash is not necessarily Automated Security Helper. MSYS2 supplies the Almquist shell under that name, and the project documents a CI collision that produced an illegal-option error. Exit status alone cannot identify the program: ASH findings and that shell error can both return 2.",
                "The extension probes --version and requires the response to name automated-security-helper. It defaults to ashx, falls back to ash only when ashx is absent, and never substitutes a configured executable. This turns the installation boundary into a checkable question before the scan begins. Native package work addresses the preceding step by inspecting the built artifact's actual contents, while the VSIX similarly checks its member list and required files."
            ],
            sources: [
                "ash-vscode",
                "ash-packaging"
            ]
        },
        {
            id: "editor",
            title: "Use a captured report with a known diagnostic count.",
            paragraphs: [
                "The source includes a real detect-secrets scan over a fixture containing an AWS-published example value. The recorded run exited 2 and produced three results. Its absolute machine path was normalized to /workspace before the report was committed. Selected fields from one result show exactly what the parser receives.",
                "The path is relative to the scanned directory. The region names line 2 but supplies no columns. charOffset and byteOffset are -1, meaning unknown; treating them as columns would place the finding before the beginning of the file. The parser preserves the location information that exists and does not invent precision the scanner did not provide.",
                "The committed parser test expects three findings, the three rule IDs, detect-secrets as the scanner name, and line 2 for every result. The editor suite then checks that findings reach the diagnostic collection. A second fixture empties results and must produce zero diagnostics. That control matters: a mapper that always manufactures one finding could otherwise satisfy a test that only asks for a nonzero count."
            ],
            sources: [
                "ash-vscode-fixture",
                "ash-vscode-tests",
                "ash-vscode"
            ],
            blocks: [
                {
                    id: "editor-sarif-result",
                    kind: "code",
                    language: "json",
                    title: "Selected fields from the captured SARIF result",
                    code: `{
  "ruleId": "SECRET-AWS-ACCESS-KEY",
  "kind": "fail",
  "level": "error",
  "locations": [{
    "physicalLocation": {
      "artifactLocation": { "uri": "planted_secret.py" },
      "region": {
        "startLine": 2,
        "endLine": 2,
        "charOffset": -1,
        "byteOffset": -1
      }
    }
  }]
}`,
                    caption: "Selected fields from planted-secret.sarif; unrelated fields and the report envelope are omitted. No secret value is needed to explain the mapping.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "ash-vscode-fixture"
                    ],
                    afterParagraph: 0
                },
                {
                    id: "editor-diagnostic-expectations",
                    kind: "table",
                    title: "What the committed parser tests expect",
                    columns: [
                        "Input",
                        "Expected parsed result",
                        "Why it matters"
                    ],
                    rows: [
                        [
                            "Captured planted-secret.sarif",
                            "Three findings at planted_secret.py, line 2",
                            "The actual report reaches the mapping layer"
                        ],
                        [
                            "Same report with results emptied",
                            "Zero findings",
                            "The mapper does not invent a diagnostic"
                        ],
                        [
                            "Unknown offsets and absent columns",
                            "No start or end columns",
                            "Unknown location data stays unknown"
                        ]
                    ],
                    caption: "Expected results defined in test/sarif.test.ts, including the empty-results control.",
                    provenance: "source-summary",
                    sourceIds: [
                        "ash-vscode-tests"
                    ],
                    afterParagraph: 2
                }
            ]
        },
        {
            id: "outcomes",
            title: "Keep an empty panel from concealing a failed scan.",
            paragraphs: [
                "The same visible count of zero can come from clean code, a missing report, a cancelled process, or scanners that never ran. The extension therefore returns an explicit status as well as diagnostics. Only ok and incomplete leave findings on screen. Other outcomes clear the previous scan's diagnostics and show a message, so old results are not presented as evidence from the latest attempt.",
                "Exit 1 needs particular care. With a report written by this run, it can mean incomplete coverage, and its findings remain useful. With no current report, it can mean a crash. The integration deletes prior reports before scanning, with modification-time checks when deletion fails, then reads aggregated scanner results to assess coverage. It does not infer success merely from SARIF invocation flags.",
                "That coverage interpretation is duplicated in TypeScript, so the source includes a shared set of 18 cases checked against both the extension and ASH's Python rule. The cases give the two readers a common expected verdict. Their existence is stronger evidence of intended agreement than naming both functions coverage_complete, but a future rule change still needs to update and exercise that agreement."
            ],
            sources: [
                "ash-vscode",
                "ash-coverage-cases"
            ]
        },
        {
            id: "trust",
            title: "Test the bridge through the installed artifact.",
            paragraphs: [
                "The extension refuses to scan an untrusted workspace because ASH can load project configuration that imports Python plugin modules. The permission boundary is the code that will execute, which is more than the editor settings a repository can supply. Output paths are likewise constrained to the workspace because the scan clears directories beneath its output location.",
                "The source's integration suite drives the registered command in a real extension host. Its default CLI replays captured reports; an explicitly configured real-ASH mode performs genuine scans. A separate VSIX path installs and exercises the packaged extension. Those are different levels of evidence. When checking an editor integration, follow one known finding all the way into a diagnostic, follow an empty control, and inspect the failure status before calling the experience complete."
            ],
            sources: [
                "ash-vscode"
            ]
        }
    ],
    takeaway: "Verify one known finding and one clean control through the editor, while preserving a distinct status for runs that did not establish coverage.",
    implementationNotes: [
        "The displayed result is a committed captured fixture. Test expectations were inspected in source; no new editor or package run is asserted here.",
        "The pinned README distinguishes a stub-driven extension host, real ASH scans, and the installed VSIX test path.",
        "The cited implementation is source at bd1ce7de6f797548a603ca43d3bf6ab497d3fcee. Registry and marketplace distribution are separate release claims."
    ],
    sources: [
        {
            id: "ash-packaging",
            label: "ASH native packaging and artifact-content gates",
            href: "https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/packaging/README.md"
        },
        {
            id: "ash-vscode",
            label: "VS Code execution, outcome, trust, and test contracts",
            href: "https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/README.md"
        },
        {
            id: "ash-capability-branch",
            label: "Pinned ASH capability implementation",
            href: "https://github.com/awslabs/automated-security-helper/tree/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee"
        },
        {
            id: "ash-vscode-fixture",
            label: "Captured planted-secret SARIF report",
            href: "https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/test/fixtures/planted-secret.sarif"
        },
        {
            id: "ash-vscode-tests",
            label: "Parser assertions and the empty-results control",
            href: "https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/test/sarif.test.ts"
        },
        {
            id: "ash-coverage-cases",
            label: "Shared coverage-verdict fixtures",
            href: "https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/test/fixtures/coverage-cases/cases.json"
        }
    ],
    relatedCase: {
        label: "The broader Automated Security Helper work",
        href: "/work/automated-security-helper/"
    }
},
  {
    slug: "handoffs-that-carry-the-work",
    title: "When two state files disagree, which one does the next session inherit?",
    deck: "A BASE fixture with current TOML and stale JSON turns an abstract handoff problem into a testable state transition.",
    topic: "ai-workflows",
    tags: [
        "Agent teams",
        "Decision memory",
        "Reviewed learning"
    ],
    project: "BASE, CARL, PAUL, and SEED",
    overview: "Inspect the state a new session reads, the fields synchronization preserves, and the separate decision to approve a reusable rule.",
    intro: [
        "The test workspace contains two answers to the same question. paul.toml says phase 119 is in progress and the loop is at APPLY. A legacy paul.json says phase 1 is complete. A handoff that simply gathers both files gives the next session more context and less certainty.",
        "I used that fixture in my BASE state-consistency work to make continuity testable. The tools need a declared source of current state and a predictable way to update their other views. A related CARL startup fix asks the preceding question: when the next session opens, can it find the configuration that tells it which rules apply?"
    ],
    diagram: {
        kind: "flow",
        title: "Carry the decision, the state, and the next step.",
        steps: [
            {
                label: "Learn",
                detail: "Capture what the work revealed."
            },
            {
                label: "Review",
                detail: "Decide which lessons should guide later work."
            },
            {
                label: "Recall",
                detail: "Bring back the decisions relevant to this task."
            },
            {
                label: "Continue",
                detail: "Resume from a clear state and next action."
            }
        ],
        caption: "A reviewed learning loop. Remembering an observation and approving an operating rule are different decisions."
    },
    sections: [
        {
            id: "decisions",
            title: "Give current state and durable decisions different homes.",
            paragraphs: [
                "The phase number tells a session where the work stands. It does not explain why the team chose a database, whether a proposed rule was approved, or what a previous experiment ruled out. Putting all of those facts into one transcript forces every reader to reconstruct their authority and relevance.",
                "CARL's documented decision record separates the decision, rationale, date, and recall terms. Its domain rules can bring a relevant record into the next prompt. A remembered preference still needs a reason and a scope: a decision appropriate for one project should not become an unexplained default for every later task. BASE's project state and PAUL's work loop answer a different question, the point from which execution should continue.",
                "This distinction gives a handoff a useful review question. Is this item a current fact to synchronize, a decision already in force, or a proposal awaiting review? The next session should be able to answer from the record itself. Replaying more of the conversation does not resolve contradictory state or establish permission to adopt a new rule."
            ],
            sources: [
                "carl-decisions",
                "base-memory"
            ]
        },
        {
            id: "state",
            title: "Make the conflicting-state fixture choose one result.",
            paragraphs: [
                "The BASE test writes the TOML below and also writes a deliberately stale JSON file. It then calls base_sync_satellite for the current directory. The expected behavior is specific: prefer paul.toml, update both the workspace satellite and the project record, and keep unrelated handoff information already attached to the project.",
                "The test checks phase_name, phase_number, phase_status, and loop_position in the workspace view. It also checks that the project keeps preserved: true, its handoff flag, .paul/HANDOFF.md, and the prior plan-completion timestamp. Synchronization must copy new state without erasing useful state that the satellite did not replace.",
                "The fixture covers more than successful parsing. Neighboring cases preserve a zero phase total, fall back to legacy JSON when TOML is absent, report both supported filenames when neither exists, and reject a malformed table before writing either destination. Those distinctions make a retry or a resumed session easier to interpret: a rejected update should not leave half of the workspace telling a new story."
            ],
            sources: [
                "base-state",
                "base-state-fixture"
            ],
            blocks: [
                {
                    id: "handoff-current-toml",
                    kind: "code",
                    language: "toml",
                    title: "Current state from the committed fixture",
                    code: `name = "pact"

[milestone]
name = "M-HARDEN-0722"
phases = 1

[phase]
number = 119
name = "QUALITY-codebase-hardening"
status = "in_progress"

[loop]
position = "APPLY"`,
                    caption: "Excerpt from the paul.toml written by satellite-state.test.mjs. The fixture also writes paul.json with phase 1 marked complete.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "base-state-fixture"
                    ],
                    afterParagraph: 0
                },
                {
                    id: "handoff-sync-expectations",
                    kind: "code",
                    language: "javascript",
                    title: "The operation and selected expectations",
                    code: `const result = handleSatellite("base_sync_satellite", { path: "." }, workspace);

assert.deepEqual(result, {
  satellite: "pact",
  workspace_synced: true,
  project_synced: true,
  project_created: false,
});

assert.equal(projects.items[0].paul.handoff, true);
assert.equal(projects.items[0].paul.handoff_path, ".paul/HANDOFF.md");`,
                    caption: "Selected assertions from satellite-state.test.mjs, with setup and intervening reads omitted.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "base-state-fixture"
                    ],
                    afterParagraph: 1
                }
            ]
        },
        {
            id: "learning",
            title: "Check startup and approval separately from state synchronization.",
            paragraphs: [
                "CARL exposed a smaller continuity failure at startup. Native plugin installation did not run the installer that creates .carl/carl.json. The prompt hook could then find no scope and silently inject nothing. The SessionStart fix seeds a bundled starter configuration only when no supported configuration is found in the same ten-level ancestor search. An existing v1 manifest also counts, so startup does not cover old rules with a new template.",
                "That repair makes configuration available; it does not grant an observation the authority of a rule. CARL documents separate tools for staging, approving, and rejecting proposals. A session can record what it learned, while a reviewed decision determines whether later sessions should apply it. BASE's session memory provides another place to retain observations without declaring them permanent policy.",
                "For a handoff exercise, seed a disposable workspace with conflicting current and legacy state, synchronize it, and inspect both destination records. Restart with an existing CARL configuration and verify it survives. Then inspect a staged proposal before approving it. These are small, observable checks on continuity: which state wins, what is preserved, and which decisions become active."
            ],
            sources: [
                "carl-startup",
                "carl-seeder",
                "carl-decisions",
                "base-memory"
            ]
        }
    ],
    takeaway: "Declare which state wins, verify what synchronization preserves, and keep proposed lessons separate from approved operating rules.",
    implementationNotes: [
        "The BASE TOML example and assertions are excerpts from the draft PR #2 head b160e0bc61930cc5b64215638e5eee3828a763cf.",
        "CARL's startup fix is pinned to 13fb8e276b785da66cb4f64920141800a007a01a. Its scope search recognizes both v2 carl.json and a legacy v1 manifest.",
        "The walkthrough demonstrates source-defined state behavior. It does not claim a newly executed end-to-end replay or quantify productivity gains."
    ],
    sources: [
        {
            id: "base-state",
            label: "BASE #2: draft state-consistency and portable-install work",
            href: "https://github.com/mh0pe/base-v1/pull/2"
        },
        {
            id: "base-state-fixture",
            label: "Conflicting TOML/JSON fixture and synchronization assertions",
            href: "https://github.com/mh0pe/base-v1/blob/b160e0bc61930cc5b64215638e5eee3828a763cf/tests/satellite-state.test.mjs"
        },
        {
            id: "carl-startup",
            label: "CARL #2: plugin startup configuration",
            href: "https://github.com/mh0pe/carl/pull/2"
        },
        {
            id: "carl-seeder",
            label: "CARL configuration seeding and existing-scope checks",
            href: "https://github.com/mh0pe/carl/blob/13fb8e276b785da66cb4f64920141800a007a01a/hooks/seed-carl-config.py"
        },
        {
            id: "base-memory",
            label: "BASE session-memory and reviewed-learning documentation",
            href: "https://github.com/mh0pe/base-v1/blob/b160e0bc61930cc5b64215638e5eee3828a763cf/README.md"
        },
        {
            id: "carl-decisions",
            label: "CARL decision records and proposal-management tools",
            href: "https://github.com/mh0pe/carl/blob/13fb8e276b785da66cb4f64920141800a007a01a/README.md"
        }
    ],
    relatedCase: {
        label: "The agent systems project story",
        href: "/work/agent-systems/"
    }
},
  {
    slug: "integrity-bound-yarn-pnp-for-bazel",
    title: "Make Bazel verify the Yarn state it will load",
    deck: "An experimental importer consumes a checked-in PnP fixture, binds its files to an integrity manifest, and exposes exactly which validation remains incomplete.",
    topic: "infrastructure",
    tags: [
        "Build systems",
        "Supply-chain integrity",
        "Reproducibility"
    ],
    project: "rules_js and Yarn Plug'n'Play",
    overview: "Follow a real BUILD target and dependency-using program through the boundary between Yarn's resolution decisions and Bazel's execution inputs.",
    intro: [
        "The fixture's program pads '7' into '007', checks that 7 is odd, and loads React plus react-dom. Its BUILD file never asks Yarn to install those packages. The test target uses the project's checked-in Plug'n'Play resolver and cache, with verification before that resolver loads.",
        "I built this experimental zero-install importer for rules_js to consume the dependency state a project already owns. The upstream pull request closed without merging, and the implementation remains in my fork. Its fixture shows how the import works; the validation record also identifies the final Bazel run that still needs to complete."
    ],
    diagram: {
        kind: "integrity",
        title: "Verify the pieces before the resolver runs.",
        steps: [
            {
                label: "Project resolution",
                detail: "The lockfile, dependency graph, and resolver agree."
            },
            {
                label: "Exact files",
                detail: "Caches, unpacked files, types, and executable modes are bound."
            },
            {
                label: "Integrity check",
                detail: "Paths and contents are verified before code loads."
            },
            {
                label: "Bazel execution",
                detail: "The verified resolver serves the build or test."
            }
        ],
        caption: "Two kinds of input meet at a single boundary: dependency meaning and file integrity. Verification happens before loading the resolver."
    },
    sections: [
        {
            id: "respect-state",
            title: "Use the dependency state Yarn already produced.",
            paragraphs: [
                "Yarn Plug'n'Play resolves dependency requests without constructing a conventional linked node_modules tree. This fixture was generated with Yarn 4.18.0 and commits yarn.lock, .pnp.data.json, .pnp.cjs, .yarnrc.yml, package archives, and unplugged files. The importer receives labels for those files plus an integrity manifest. It does not run Yarn to make a second installation.",
                "Repository analysis checks the relationship between the lockfile and the PnP graph, including dependency edges, aliases, virtual packages, and their physical locations. Files can each parse correctly while disagreeing about what a dependency request should resolve to. That is why the graph comparison precedes execution rather than relying on a later module-not-found error.",
                "The generated @pnp definitions expose the two targets shown below. One runs the fixture program; the other verifies the imported inputs. The program exercises cached packages and an intentionally unplugged left-pad package, so the example covers both kinds of content Yarn can ask the resolver to load."
            ],
            sources: [
                "pnp-review",
                "pnp-fixture",
                "pnp-build",
                "pnp-main"
            ],
            blocks: [
                {
                    id: "pnp-build-targets",
                    kind: "code",
                    language: "starlark",
                    title: "The fixture's two Bazel targets",
                    code: `load("@pnp//:defs.bzl", "pnp_js_test", "pnp_verify_test")

pnp_js_test(
    name = "main_test",
    entry_point = "main.js",
)

pnp_verify_test(
    name = "verify_cache_test",
)`,
                    caption: "Excerpts from the committed BUILD.bazel. Cache and unplugged filegroup declarations are omitted here.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "pnp-build"
                    ],
                    afterParagraph: 2
                },
                {
                    id: "pnp-fixture-program",
                    kind: "code",
                    language: "javascript",
                    title: "The program actually requests dependencies",
                    code: `const leftPad = require('left-pad')
const isOdd = require('is-odd')
const React = require('react')
const ReactDom = require('react-dom')
const assert = require('node:assert')
assert.strictEqual(leftPad('7', 3, '0'), '007')
assert.strictEqual(isOdd(7), true)
assert.strictEqual(React.version, '19.2.4')
assert.strictEqual(typeof ReactDom.createPortal, 'function')
console.log('pnp-zero-install-ok')`,
                    caption: "The committed main.js fixture exercises cached dependencies, an unplugged package, and React's peer-related package graph.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "pnp-main"
                    ],
                    afterParagraph: 2
                }
            ]
        },
        {
            id: "files",
            title: "Verify files before handing control to the resolver.",
            paragraphs: [
                "The integrity manifest binds the resolver, graph, configuration, lockfile, archives, and referenced unplugged files. Each record includes SHA-512, regular-file type, and executable mode. A filename alone does not establish that the expected content is present, and content alone does not describe whether the file is executable.",
                "Runtime verification checks those records and the expected tree membership before .pnp.cjs is loaded. It also compares archive checksums with the lockfile where checksums exist. Packages without a lockfile checksum remain covered by the explicit integrity manifest. This gives the build a declared set of inputs and a place to reject accidental changes before executing the imported resolver.",
                "Updating dependencies therefore changes more than package.json. The documented workflow runs Yarn on the developer's machine, regenerates the integrity manifest, and commits the resulting state together. The manifest is a consistency check against reviewed inputs; it does not establish that a dependency is trustworthy merely because someone supplied matching hashes."
            ],
            sources: [
                "pnp-review",
                "pnp-fixture",
                "pnp-manifest"
            ],
            blocks: [
                {
                    id: "pnp-resolver-integrity-record",
                    kind: "code",
                    language: "json",
                    title: "The resolver's actual integrity record",
                    code: "{\n  \"version\": 1,\n  \"files\": {\n    \".pnp.cjs\": {\n      \"executable\": true,\n      \"sha512\": \"9f4f53a0cc4c058a1b71995aa44b0b75f7d7ff98b79830a94bf87404aec2c27c3fbdeee5e344fd1849f77e75dd74fdedd66b10dffc4b7b3e7215b4462f8ec76b\",\n      \"type\": \"file\"\n    }\n  }\n}\n",
                    caption: "The .pnp.cjs entry from the fixture's version 1 integrity manifest, with all other file records omitted. The complete SHA-512 value binds the resolver's contents; executable mode and regular-file type are separate recorded properties.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "pnp-manifest"
                    ],
                    afterParagraph: 0
                }
            ]
        },
        {
            id: "adoption",
            title: "Keep the experimental support and its evidence specific.",
            paragraphs: [
                "The review distinguishes versions and execution modes. Yarn 4.18.0 with lockfile metadata v10 is the runtime fixture. Yarn 3.8.7 with metadata v6 has import and verification coverage; the review does not claim its runtime works under Bazel. Lockfile v8 has parser coverage. The wrappers target CommonJS PnP and do not provide an ESM loader or emulate the linked node_modules layout expected by other rules.",
                "The final reconstructed tree has recorded direct verifier checks, byte-identical manifest regeneration, and Yarn's own immutable-cache checks. An earlier focused Bazel run passed, but it predates later changes. The final full Yarn 4 Bazel run stalled without progress and was stopped. Reporting those as one green test result would erase the remaining uncertainty precisely where an adopter needs it.",
                "Before using the importer for a real build, reproduce the small fixture at a pinned revision, then exercise the dependency patterns your targets need. Verify that a deliberately changed local input is refused before the resolver runs. The next required proof is a completed Bazel run on the final implementation and target environment, not another restatement that all the inputs are pinned."
            ],
            sources: [
                "pnp-review",
                "pnp-implementation"
            ],
            blocks: [
                {
                    id: "pnp-recorded-validation",
                    kind: "table",
                    title: "The review separates completed checks from the unfinished gate",
                    columns: [
                        "Evidence",
                        "Recorded result",
                        "Scope"
                    ],
                    rows: [
                        [
                            "Final direct verifier suite",
                            "14 of 14 tests passed",
                            "Verifier behavior on the final reconstructed tree"
                        ],
                        [
                            "Yarn 4 fixture via yarn node",
                            "pnp-zero-install-ok",
                            "Yarn runtime, not the final Bazel invocation"
                        ],
                        [
                            "Earlier focused Bazel run",
                            "13 of 13 tests passed",
                            "Predates later hardening changes"
                        ],
                        [
                            "Final full Yarn 4 Bazel gate",
                            "Stopped after no progress; exit 143",
                            "Not claimed passing"
                        ]
                    ],
                    caption: "Results reported in PR #2957, separated by execution mode and revision.",
                    provenance: "recorded-output",
                    sourceIds: [
                        "pnp-review"
                    ],
                    afterParagraph: 1
                }
            ]
        }
    ],
    takeaway: "Verify the relationship between the graph, resolver, and exact files, then report runtime evidence at the revision and execution mode actually tested.",
    implementationNotes: [
        "The contribution is experimental and unmerged upstream. All fixture links use fork commit 40014c26323f0280b5f95ce48609b7bf7186f409.",
        "The final full Yarn 4 Bazel gate is explicitly not claimed passing. Earlier Bazel evidence and final direct verification are different records.",
        "CommonJS PnP is the documented boundary. Yarn 3 runtime, ESM loaders, and consumers requiring linked node_modules are not established by this example."
    ],
    sources: [
        {
            id: "pnp-review",
            label: "rules_js #2957: closed experimental proposal and qualified validation record",
            href: "https://github.com/aspect-build/rules_js/pull/2957"
        },
        {
            id: "pnp-implementation",
            label: "Pinned public importer implementation in the fork",
            href: "https://github.com/mh0pe/rules_js/tree/40014c26323f0280b5f95ce48609b7bf7186f409/npm/private/pnp"
        },
        {
            id: "pnp-fixture",
            label: "Yarn 4 fixture inputs, scope, and update procedure",
            href: "https://github.com/mh0pe/rules_js/blob/40014c26323f0280b5f95ce48609b7bf7186f409/e2e/pnp_zero_install/README.md"
        },
        {
            id: "pnp-build",
            label: "Actual PnP test and verification targets",
            href: "https://github.com/mh0pe/rules_js/blob/40014c26323f0280b5f95ce48609b7bf7186f409/e2e/pnp_zero_install/BUILD.bazel"
        },
        {
            id: "pnp-main",
            label: "Dependency-using fixture program",
            href: "https://github.com/mh0pe/rules_js/blob/40014c26323f0280b5f95ce48609b7bf7186f409/e2e/pnp_zero_install/main.js"
        },
        {
            id: "pnp-manifest",
            label: "Fixture integrity manifest with types, modes, and hashes",
            href: "https://github.com/mh0pe/rules_js/blob/40014c26323f0280b5f95ce48609b7bf7186f409/e2e/pnp_zero_install/.pnp.integrity.json"
        }
    ],
    relatedCapability: {
        label: "What the Yarn importer makes possible in my rules_js fork",
        href: "/capabilities/#capability-rules-js-pnp"
    }
},
  {
    slug: "typed-svg-dom",
    title: "A live SVG width is more than a number",
    deck: "Changing one rectangle connects prototype identity, live values, and geometry in Lightpanda's SVG implementation.",
    topic: "browser",
    tags: [
        "SVG",
        "Platform contracts",
        "Incremental delivery"
    ],
    project: "Lightpanda",
    overview: "Follow the actual assertions behind a typed SVG property, then see why those dependencies shaped seven separate contributions.",
    intro: [
        "The rectangle starts with width 30. A test assigns 35 through rect.width.baseVal.value, then expects the width attribute to read '35' and getBBox().width to return 35. Those three observations connect a JavaScript property, a document attribute, and a geometry calculation. Implementing only one of them would leave an SVG API that looks present but behaves inconsistently.",
        "I used contracts like this to split a broad Lightpanda SVG prototype into seven contributions: type foundations, live values, collections, geometry, structure, resources, and text. All seven merged. The rectangle test gives a smaller way into that work than a feature list, because each expected result explains what the next layer depends on."
    ],
    diagram: {
        kind: "layers",
        title: "Seven layers, assembled into one capability.",
        steps: [
            {
                label: "Type foundations",
                detail: "Prototype inheritance and SVG identity."
            },
            {
                label: "Live values",
                detail: "Typed scalar values stay connected to attributes."
            },
            {
                label: "Collections",
                detail: "Lists preserve live and transactional behavior."
            },
            {
                label: "Geometry",
                detail: "Paths, lengths, points, and bounds."
            },
            {
                label: "Structure",
                detail: "The elements that organize the document."
            },
            {
                label: "Resources",
                detail: "Typed reusable graphics resources."
            },
            {
                label: "Text",
                detail: "Text elements and deterministic fallback metrics."
            }
        ],
        caption: "Read from the foundation upward. The layers build the SVG document model that programs interact with, rather than painting a page on screen."
    },
    sections: [
        {
            id: "foundation",
            title: "Keep the property attached to the element.",
            paragraphs: [
                "The geometry fixture begins with this rectangle. Its typed width property is an SVGAnimatedLength. Repeated reads must retain object identity, and baseVal must remain connected to the element's attribute. Returning a newly parsed number on every read would satisfy a one-time value check while failing the API that callers actually use.",
                "The selected assertions check identity before mutation. They then write through baseVal and read the string attribute and animVal. The two value objects are distinct: the animated value is readable, but assigning to it throws NoModificationAllowedError. A live object therefore needs a stable relationship to the element and an explicit rule about which side can be changed.",
                "That behavior depends on the type foundation. The first contribution derives SVG prototype chains at compile time so element-specific interfaces inherit the graphics and geometry behavior they need. Live scalar values and collections build on those identities. Splitting them lets a reviewer examine object lifetime and mutation semantics before reasoning about path lengths or bounding boxes."
            ],
            sources: [
                "svg-types",
                "svg-values",
                "svg-collections",
                "svg-geometry-test"
            ],
            blocks: [
                {
                    id: "svg-rectangle-fixture",
                    kind: "code",
                    language: "html",
                    title: "The rectangle in the geometry fixture",
                    code: `<rect id=rect x="10" y="20" width="30" height="40" rx="20"></rect>`,
                    caption: "Exact element from geometry.html inside its enclosing SVG document.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "svg-geometry-test"
                    ],
                    afterParagraph: 0
                },
                {
                    id: "svg-live-width",
                    kind: "code",
                    language: "javascript",
                    title: "Identity and live mutation are both tested",
                    code: `const rect = $('#rect');
testing.expectEqual(true, rect.x instanceof SVGAnimatedLength);
testing.expectEqual(true, rect.x === rect.x);
testing.expectEqual(true, rect.width.baseVal === rect.width.baseVal);
testing.expectEqual(false, rect.width.baseVal === rect.width.animVal);
testing.expectEqual(30, rect.width.baseVal.value);
rect.width.baseVal.value = 35;
testing.expectEqual('35', rect.getAttribute('width'));
testing.expectEqual(35, rect.width.animVal.value);
testing.expectError('NoModificationAllowedError', () => { rect.width.animVal.value = 5; });`,
                    caption: "Source assertions from the typedShapeProperties test. Its harness supplies $ and testing; these are test expectations.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "svg-geometry-test"
                    ],
                    afterParagraph: 1
                }
            ]
        },
        {
            id: "geometry",
            title: "Make the geometry observe the changed state.",
            paragraphs: [
                "A later block in the same fixture reads getBBox() after the width assignment. It expects x = 10, y = 20, width = 35, and height = 40. The method lives on SVGGraphicsElement.prototype, rather than being copied onto every concrete shape. The earlier type and live-value work gives this geometry query a consistent object to inspect.",
                "The line fixture makes distance queries easy to check independently. Its endpoints are (1, 2) and (4, 6), so the length is 5 and the point halfway along is (2.5, 4). Those values expose a useful API contract with no rendering screenshot required. The same test file also exercises curves, partial paths, and transformed containers where the calculations are less obvious.",
                "A separate pathLength check writes an SVGAnimatedNumber, rejects invalid numeric assignments, and verifies that the prior attribute value survives. It also verifies that changing an author's pathLength calibration does not change the native geometric length returned by getTotalLength(). Similar-looking numbers can represent different quantities, and the test needs to keep them separate.",
                "This geometry work supplies analytic fill bounds and path queries. The text layer supplies typed text elements and deterministic fallback metrics without a new shaping dependency. Those capabilities let programs inspect the document; they do not imply that Lightpanda paints a page or reproduces every font engine's measurements."
            ],
            sources: [
                "svg-geometry",
                "svg-geometry-test",
                "svg-text"
            ],
            blocks: [
                {
                    id: "svg-bounds-after-mutation",
                    kind: "code",
                    language: "javascript",
                    title: "The bounding box sees width 35",
                    code: `let box = $('#rect').getBBox();
testing.expectEqual(10, box.x);
testing.expectEqual(20, box.y);
testing.expectEqual(35, box.width);
testing.expectEqual(40, box.height);`,
                    caption: "A later block in the same committed fixture, following the earlier width mutation.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "svg-geometry-test"
                    ],
                    afterParagraph: 0
                },
                {
                    id: "svg-line-measurement",
                    kind: "code",
                    language: "javascript",
                    title: "A distance query with a checkable answer",
                    code: `// Fixture: <line id=line x1="1" y1="2" x2="4" y2="6"></line>
testing.expectEqual(5, $('#line').getTotalLength());
let point = $('#line').getPointAtLength(2.5);
testing.expectEqual(2.5, point.x);
testing.expectEqual(4, point.y);`,
                    caption: "Selected source assertions. The opening comment repeats the fixture element for context; an intervening point-type assertion is omitted.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "svg-geometry-test"
                    ],
                    afterParagraph: 1
                }
            ]
        },
        {
            id: "review",
            title: "Let the dependency decide the review boundary.",
            paragraphs: [
                "The seven contributions follow the questions the implementation has to answer. Can JavaScript identify the element? Do typed values stay live? Do collection operations preserve their mutation rules? Can geometry use those values? Structural and resource elements then extend the model, followed by text. A split by file count would not necessarily expose those dependencies.",
                "This ordering also gives failures a more useful location. If width.baseVal is detached, the geometry layer cannot fix the underlying state relationship. If the attribute updates correctly but getBBox() still reads 30, the next investigation belongs in geometry. The test connects the layers while the review structure keeps each layer's reasoning manageable.",
                "For the next browser API, I would begin with a similarly small observable sequence: read a typed value, mutate it, inspect the underlying document, and call a dependent API. Include the invalid operation that must preserve prior state. That sequence gives both implementation and review something firmer than a claim that an interface has been added."
            ],
            sources: [
                "svg-types",
                "svg-values",
                "svg-collections",
                "svg-structure",
                "svg-resources",
                "svg-text"
            ]
        }
    ],
    takeaway: "Test the relationship between a typed property, its live document state, and the APIs that consume it, then split the implementation along those dependencies.",
    implementationNotes: [
        "The displayed assertions are pinned to the geometry contribution at 952a860119da3f48060515679197cf1168fde318. They were inspected, not rerun for this article.",
        "The linked reviews describe all seven merged layers and their repository and applicable Web Platform Test validation.",
        "Analytic geometry and deterministic text fallback measurements are scoped capabilities, distinct from painting and a complete font-shaping stack."
    ],
    sources: [
        {
            id: "svg-types",
            label: "Lightpanda #3012: SVG prototype foundations",
            href: "https://github.com/lightpanda-io/browser/pull/3012"
        },
        {
            id: "svg-values",
            label: "Lightpanda #3034: live scalar values",
            href: "https://github.com/lightpanda-io/browser/pull/3034"
        },
        {
            id: "svg-collections",
            label: "Lightpanda #3030: live collection semantics",
            href: "https://github.com/lightpanda-io/browser/pull/3030"
        },
        {
            id: "svg-geometry",
            label: "Lightpanda #3033: analytic geometry and paths",
            href: "https://github.com/lightpanda-io/browser/pull/3033"
        },
        {
            id: "svg-geometry-test",
            label: "Actual rectangle, pathLength, and line-query assertions",
            href: "https://github.com/lightpanda-io/browser/blob/952a860119da3f48060515679197cf1168fde318/src/browser/tests/element/svg/geometry.html"
        },
        {
            id: "svg-structure",
            label: "Lightpanda #3031: structural elements",
            href: "https://github.com/lightpanda-io/browser/pull/3031"
        },
        {
            id: "svg-resources",
            label: "Lightpanda #3029: resource elements",
            href: "https://github.com/lightpanda-io/browser/pull/3029"
        },
        {
            id: "svg-text",
            label: "Lightpanda #3032: text DOM and fallback metrics",
            href: "https://github.com/lightpanda-io/browser/pull/3032"
        }
    ],
    linkedinPost: {
        href: "https://www.linkedin.com/posts/madisonhsteiner_webapi-derive-svg-prototype-chains-by-mh0pe-activity-7498223977895559168-vUST",
        label: "Join the conversation about SVG foundations on LinkedIn"
    },
    relatedCapability: {
        label: "See what the seven SVG layers added to Lightpanda",
        href: "/capabilities/#capability-lightpanda-svg"
    }
},
  {
    slug: "aws-labs-mcp",
    title: "Inspect the document before extracting its images",
    deck: "A document-tool example separates rendered pages from embedded assets, then makes selection and file creation explicit.",
    topic: "ai-workflows",
    tags: [
        "MCP",
        "Document tools",
        "Execution boundaries"
    ],
    project: "AWS Labs MCP",
    overview: "Follow the inspect_document_assets and extract_document_assets interfaces in the public fork, with their input, dependency, and output limits.",
    intro: [
        "An agent asked to reuse a chart from a report has at least two possible tasks: render the page containing the chart, or extract an image embedded in that page. Those outputs are different. A page image preserves surrounding layout; an embedded asset may be only one component of the chart and contain none of its labels.",
        "My document-tool work makes that choice visible. Slide-image extraction was integrated into AWS Labs MCP. The later inspect-and-extract asset tools discussed here remain a public fork implementation from the closed, unmerged PR #2658. Following one document through those interfaces explains the design more clearly than treating every document capability as interchangeable."
    ],
    diagram: {
        kind: "domains",
        title: "Four contribution areas, with distinct responsibilities.",
        steps: [
            {
                label: "Documents",
                detail: "Configurable size limits and slide images."
            },
            {
                label: "Document assets",
                detail: "Inspect and extract embedded images."
            },
            {
                label: "Transport",
                detail: "Connect tools through local or network interfaces."
            },
            {
                label: "Browser sessions",
                detail: "Create, observe, and close a temporary session."
            }
        ],
        caption: "These are independent contribution areas, not one execution pipeline. Each exposes a different part of an agent's working environment."
    },
    sections: [
        {
            id: "documents",
            title: "Choose the representation the task actually needs.",
            paragraphs: [
                "The document loader already offers text extraction, image loading, and rendered slide or page images. Rendering uses LibreOffice for PowerPoint conversion and poppler for PDF-to-image output. A screenshot of a whole slide can be the right input when the arrangement of text and graphics carries meaning.",
                "Embedded-asset extraction asks a narrower question: which images are stored inside the document, and which should be written separately? The asset implementation handles PDF directly with pdfplumber and converts supported Office formats through LibreOffice. That means its result should be understood in the context of the converted document, not assumed to reproduce every editable object in the original file.",
                "Before asking for extraction, I want a caller to choose between those representations. A text-only summary may need neither. A layout analysis may need a rendered page. Reusing a photograph may need an embedded image. Naming the representation in the tool surface keeps that decision available to the application and its user."
            ],
            sources: [
                "mcp-documents",
                "mcp-assets-readme",
                "mcp-assets-server"
            ]
        },
        {
            id: "images",
            title: "Inspect, select an index, then create files.",
            paragraphs: [
                "The first tool accepts a file path and timeout, then returns document metadata and an inventory of assets. The second accepts the same document, an output directory, and optional asset_indices from that inventory. Omitting the indices means extract all. The illustrative calls below use the actual argument names; index 0 stands for an asset the caller has already inspected and chosen.",
                "Inspection is useful even when extraction never follows. Dimensions, image format, DPI, and color space can help distinguish a likely figure from a small repeated logo. The application can also find that a desired chart is not a single embedded image. Discovery should leave room for that answer rather than forcing a file to be produced.",
                "The implementation bounds calls with a file-size setting, an asset-count limit, path validation, and a timeout. Defaults in this revision are 50 MB, 200 assets, 30 seconds for inspection, and 60 seconds for extraction; the declared timeout range is 5 to 300 seconds. These controls describe different resources. A generous file limit does not eliminate the need to bound the number of extracted objects.",
                "The test fixture builds a PDF containing two red PNG images with different pixel dimensions. Its extraction test asks for success, a positive extracted count, and the existence of every reported output file. That last assertion connects a response object to an observable artifact. The tests exercise dispatch through helper functions and check tool registration separately; they do not demonstrate that an autonomous client selected the right image for a real user's task."
            ],
            sources: [
                "mcp-assets-server",
                "mcp-assets-readme",
                "mcp-assets-tests"
            ],
            blocks: [
                {
                    id: "mcp-inspect-call",
                    kind: "code",
                    language: "json",
                    title: "Arguments to inspect_document_assets",
                    code: `{
  "file_path": "report.pdf",
  "timeout_seconds": 30
}`,
                    caption: "Illustrative arguments using the fork's actual tool signature. report.pdf is an example path within the configured document base directory.",
                    provenance: "illustrative",
                    sourceIds: [
                        "mcp-assets-server"
                    ],
                    afterParagraph: 0
                },
                {
                    id: "mcp-extract-call",
                    kind: "code",
                    language: "json",
                    title: "Arguments to extract_document_assets after selection",
                    code: `{
  "file_path": "report.pdf",
  "output_dir": "extracted-assets",
  "asset_indices": [0],
  "timeout_seconds": 60
}`,
                    caption: "Illustrative follow-up after choosing index 0 from the inspection response.",
                    provenance: "illustrative",
                    sourceIds: [
                        "mcp-assets-server"
                    ],
                    afterParagraph: 0
                },
                {
                    id: "mcp-extraction-test",
                    kind: "code",
                    language: "python",
                    title: "The extraction test checks files, not only a success field",
                    code: `result = await _extract_assets_helper(pdf_with_images, output_dir, timeout_seconds=30)
assert result.status == 'success'
assert result.extracted_count > 0
for item in result.extracted:
    assert Path(item.output_path).exists()`,
                    caption: "Selected assertions from test_extract_tool_pdf; progress-print statements are omitted. The helper follows the tool's validation and dispatch path.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "mcp-assets-tests"
                    ],
                    afterParagraph: 3
                }
            ]
        },
        {
            id: "transport",
            title: "Deployment remains a separate decision.",
            paragraphs: [
                "A relative document path has meaning on the server's machine. Moving a tool from a local process to a network service does not make the client's files appear there. The asset server's DOCUMENT_BASE_DIR and output-directory checks are therefore part of its usable interface, alongside the extraction arguments.",
                "My separate transport contribution adds a selectable interface and host and port controls while retaining the existing local default. Its review lists server-specific exceptions. That work changes how a client reaches tools; it does not prove uniform remote support across every server or remove the need to decide where documents and outputs live."
            ],
            sources: [
                "mcp-assets-readme",
                "mcp-assets-server",
                "mcp-transport"
            ]
        },
        {
            id: "sessions",
            title: "Give temporary work an explicit lifetime.",
            paragraphs: [
                "The related AgentCore Browser implementation applies the same discipline to sessions. It exposes discovery, creation, inspection, live-view access, profile saving, and termination. Browser infrastructure creation and deletion remain outside that session tool surface. A session operation and a change to the underlying cloud infrastructure have different effects and should remain distinguishable.",
                "For document tools, the comparable question is what the caller intends to keep. Inspect an inventory, choose an asset, and verify the returned file before passing it to the next task. If the task needs the whole page, use the rendering path instead. A useful interface makes the artifact and the decision leading to it visible enough that the next step can be checked."
            ],
            sources: [
                "mcp-browser",
                "mcp-assets-server"
            ]
        }
    ],
    takeaway: "Choose between rendering and asset extraction, inspect before selecting, and verify the files the tool says it created.",
    implementationNotes: [
        "The asset API and test excerpts are pinned to awsmadi/mcp commit d30de55bb5bfb962563dca9e7efa4ae482767160. PR #2658 was closed without merging upstream.",
        "The argument examples are illustrations. The test source was inspected; no document extraction or browser session was executed for this article.",
        "Slide rendering, asset extraction, transport selection, and browser sessions are related contributions with separate release and validation scopes."
    ],
    sources: [
        {
            id: "mcp-documents",
            label: "AWS Labs MCP #2586: integrated document loading and slide images",
            href: "https://github.com/awslabs/mcp/pull/2586"
        },
        {
            id: "mcp-assets",
            label: "MCP #2658: closed, unmerged asset-extraction proposal",
            href: "https://github.com/awslabs/mcp/pull/2658"
        },
        {
            id: "mcp-assets-server",
            label: "Pinned fork implementation of both asset tool signatures",
            href: "https://github.com/awsmadi/mcp/blob/d30de55bb5bfb962563dca9e7efa4ae482767160/src/document-loader-mcp-server/awslabs/document_loader_mcp_server/server.py"
        },
        {
            id: "mcp-assets-readme",
            label: "Fork tool capabilities, dependencies, and environment limits",
            href: "https://github.com/awsmadi/mcp/blob/d30de55bb5bfb962563dca9e7efa4ae482767160/src/document-loader-mcp-server/README.md"
        },
        {
            id: "mcp-assets-tests",
            label: "Generated PDF fixture and actual extraction assertions",
            href: "https://github.com/awsmadi/mcp/blob/d30de55bb5bfb962563dca9e7efa4ae482767160/src/document-loader-mcp-server/tests/test_asset_tools.py"
        },
        {
            id: "mcp-transport",
            label: "MCP #2645: selectable transport and documented exceptions",
            href: "https://github.com/awslabs/mcp/pull/2645"
        },
        {
            id: "mcp-browser",
            label: "MCP #2740: AgentCore Browser session implementation",
            href: "https://github.com/awslabs/mcp/pull/2740"
        }
    ],
    relatedCapability: {
        label: "Where to use my AWS Labs document and browser tools",
        href: "/capabilities/#capability-aws-labs-mcp"
    }
},
  {
    slug: "cloud-runtime",
    title: "The CDK example named a module that never existed",
    deck: "A one-word Jest configuration error led to a build check for package paths inside copyable documentation examples.",
    topic: "developer-tools",
    tags: [
        "Cloud development",
        "Executable documentation",
        "Runtime contracts"
    ],
    project: "AWS CDK and jsii",
    overview: "Follow the wrong cleanup path, its correction, and the checker that caught it, including the controls that keep the checker from passing over nothing.",
    intro: [
        "The CDK documentation offered two ways to configure Jest cleanup. The command-line example named aws-cdk-lib/testhelpers/jest-autoclean. The configuration-file example named jest-cleanup. Only the first module existed. A reader copying the second example reached an export-resolution error while trying to fix a separate temporary-directory problem.",
        "My change corrected that string and added a build check for documented package subpaths. The interesting part is why the existing checks missed it: the bad path was a plain string inside a configuration object. Compiling TypeScript imports did not establish that this copyable example named a module the package actually exported."
    ],
    diagram: {
        kind: "domains",
        title: "A documented path becomes a checked package promise.",
        steps: [
            {
                label: "Locate the failure",
                detail: "jest-cleanup is not an exported subpath."
            },
            {
                label: "Correct the example",
                detail: "jest-autoclean is the module that ships."
            },
            {
                label: "Check future examples",
                detail: "Fenced package paths must match exports."
            },
            {
                label: "Related platform work",
                detail: "Preview, hotswap, and jsii have their own preserved behavior."
            }
        ],
        caption: "The main case is the documentation checker. Related CDK and jsii contributions provide context and are not stages in that check."
    },
    sections: [
        {
            id: "preview",
            title: "Start with the example a reader could actually copy.",
            paragraphs: [
                "The faulty snippet appeared in the documentation for CloudAssembly.cleanupTemporaryDirectories. An App without an outdir creates a temporary assembly directory and registers cleanup for process exit. The review explains why the Jest case needed explicit cleanup: the expected Node exit event was not fired in that environment. A green test run could therefore leave directories behind.",
                "In the investigation recorded with the change, a suite of roughly 2,300 tests left 862 directories and about 7,000 inodes. The distinction between bytes and inodes made the symptom confusing: available disk space did not establish that the filesystem could create another file. The documented cleanup configuration was supposed to give the reader a way out.",
                "Instead, aws-cdk-lib's exports map rejected the copied subpath. The error is more specific than a vague failed import: it identifies a package name the documentation promises but the package does not expose. That is a relationship a build can check without needing to reproduce the entire temporary-directory investigation."
            ],
            sources: [
                "cdk-examples"
            ],
            blocks: [
                {
                    id: "cdk-invalid-example",
                    kind: "code",
                    language: "javascript",
                    title: "The original incorrect configuration",
                    code: `module.exports = {
  setupFilesAfterEnv: ['aws-cdk-lib/testhelpers/jest-cleanup'],
};`,
                    caption: "The documented string before the correction, with an unrelated placeholder comment omitted. Do not copy this version into a configuration.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "cdk-examples"
                    ],
                    afterParagraph: 0
                },
                {
                    id: "cdk-resolution-error",
                    kind: "output",
                    title: "The recorded module-resolution failure",
                    text: `Error [ERR_PACKAGE_PATH_NOT_EXPORTED]: Package subpath './testhelpers/jest-cleanup'
is not defined by "exports" in .../node_modules/aws-cdk-lib/package.json`,
                    caption: "Error reproduced in the contribution's investigation. The abbreviated installation path is retained from the source record.",
                    provenance: "recorded-output",
                    sourceIds: [
                        "cdk-examples"
                    ],
                    afterParagraph: 2
                }
            ]
        },
        {
            id: "iterate",
            title: "Correct the name instead of making the typo permanent.",
            paragraphs: [
                "The fix changes jest-cleanup to jest-autoclean, matching the already-correct command-line example. Adding a new export alias would also make the bad string resolve, but it would turn a documentation mistake into a public package name to maintain. The investigation found no working historical use of that name to preserve.",
                "That makes the correction small and the intended behavior clear. Both documentation paths now direct Jest to the cleanup helper that ships. The separate require.resolve checks in the review confirm the premise: the old string throws ERR_PACKAGE_PATH_NOT_EXPORTED, while the corrected string resolves to testhelpers/jest-autoclean.js."
            ],
            sources: [
                "cdk-examples",
                "cdk-corrected-doc"
            ],
            blocks: [
                {
                    id: "cdk-corrected-example",
                    kind: "code",
                    language: "javascript",
                    title: "The corrected configuration",
                    code: `module.exports = {
  setupFilesAfterEnv: ['aws-cdk-lib/testhelpers/jest-autoclean'],
};`,
                    caption: "The corrected module path in the contribution. The surrounding configuration is reduced to the relevant field.",
                    provenance: "source-excerpt",
                    sourceIds: [
                        "cdk-corrected-doc"
                    ],
                    afterParagraph: 0
                }
            ]
        },
        {
            id: "examples",
            title: "Check the package paths inside fenced examples.",
            paragraphs: [
                "The new script scans fenced examples in Markdown and documentation comments for aws-cdk-lib subpaths, then compares them with the package's exports map. That catches an import as well as a string embedded in a configuration object. It runs in cdk-build.post alongside the existing check that exported files exist.",
                "The scope is deliberate. Searching every aws-cdk-lib string also finds repository paths, file references, and jsii type names that are not package imports. The review records 17 false positives from that broader approach. Restricting the search to fenced examples focuses the check on content a reader is likely to copy and execute.",
                "The recorded before-and-after output demonstrates the useful failure. Before the correction, the checker names the bad string and its documentation line. Afterward, it reports that the 803 discovered specifiers resolve. That number describes the examples present in the contribution, rather than a permanent coverage target.",
                "Two controls keep that successful count meaningful. A bogus path inserted into another source comment and into another Markdown file must be reported, so the check is not special-cased to this typo. If the pattern is broken so that no specifiers are found, the script must fail instead of congratulating itself on an empty search. Those controls test whether the checker can still see the thing it claims to verify."
            ],
            sources: [
                "cdk-examples",
                "cdk-doc-checker"
            ],
            blocks: [
                {
                    id: "cdk-checker-before",
                    kind: "output",
                    language: "text",
                    title: "The checker before correcting the example",
                    text: `$ ts-node ./scripts/verify-doc-examples-resolve.ts
Found 1 documentation example(s) naming a module that is not exported:

  cx-api/lib/legacy-moved.ts:192 -> aws-cdk-lib/testhelpers/jest-cleanup

Either correct the specifier, or add the subpath to the "exports" map in package.json.`,
                    caption: "Recorded output from PR #38675, run from packages/aws-cdk-lib. The reported exit status was 1.",
                    provenance: "recorded-output",
                    sourceIds: [
                        "cdk-examples"
                    ],
                    afterParagraph: 2
                },
                {
                    id: "cdk-checker-after",
                    kind: "output",
                    language: "text",
                    title: "The same checker after the correction",
                    text: `$ ts-node ./scripts/verify-doc-examples-resolve.ts
All 803 documentation example specifier(s) resolve to an exported subpath.`,
                    caption: "Recorded output after the one-word correction. The reported exit status was 0.",
                    provenance: "recorded-output",
                    sourceIds: [
                        "cdk-examples"
                    ],
                    afterParagraph: 2
                }
            ]
        },
        {
            id: "runtime",
            title: "Keep related platform improvements tied to their own behavior.",
            paragraphs: [
                "My other CDK and jsii contributions address different points in a developer's workflow. Fn::ForEach diff output makes loop changes inspectable while keeping unresolved collections dynamic. QuickSight hotswap uses the shared Cloud Control handler for development updates. The jsii changes cover promise cleanup, type-resolution caching, member lookup, and bundle packaging. None of those is validation of this documentation fix; each has its own behavior to preserve.",
                "The reusable step from the cleanup case is smaller. Find a copyable example that names a real interface, identify the authoritative description of that interface, and check the relationship in the build. Then make one example wrong and make the search find nothing. A documentation check becomes useful when both failures are visible before a reader encounters them."
            ],
            sources: [
                "cdk-diff",
                "cdk-hotswap",
                "jsii-cleanup",
                "jsii-types",
                "jsii-members",
                "jsii-bundle",
                "cdk-examples"
            ]
        }
    ],
    takeaway: "Treat a copyable package path as a testable interface claim, and verify that the checker detects both a wrong example and an empty search.",
    implementationNotes: [
        "The correction and checker merged in AWS CDK PR #38675. The source is pinned to 1c596d4ea1db266929c9e275991f3d59d59c7c53.",
        "The temporary-directory counts and checker output are historical observations recorded in that contribution. No CDK or Jest run is claimed for this walkthrough.",
        "The checker verifies exported package subpaths in fenced examples. It does not execute every example or validate every statement in the documentation."
    ],
    sources: [
        {
            id: "cdk-examples",
            label: "AWS CDK #38675: original failure, correction, and checker verification",
            href: "https://github.com/aws/aws-cdk/pull/38675"
        },
        {
            id: "cdk-corrected-doc",
            label: "Corrected cleanup example at the contribution revision",
            href: "https://github.com/aws/aws-cdk/blob/1c596d4ea1db266929c9e275991f3d59d59c7c53/packages/aws-cdk-lib/cx-api/lib/legacy-moved.ts"
        },
        {
            id: "cdk-doc-checker",
            label: "The documentation-subpath checker implementation",
            href: "https://github.com/aws/aws-cdk/blob/1c596d4ea1db266929c9e275991f3d59d59c7c53/packages/aws-cdk-lib/scripts/verify-doc-examples-resolve.ts"
        },
        {
            id: "cdk-diff",
            label: "Related work: Fn::ForEach change previews",
            href: "https://github.com/aws/aws-cdk-cli/pull/1063"
        },
        {
            id: "cdk-hotswap",
            label: "Related work: QuickSight development hotswap",
            href: "https://github.com/aws/aws-cdk-cli/pull/1457"
        },
        {
            id: "jsii-cleanup",
            label: "Related work: jsii resolved-promise cleanup",
            href: "https://github.com/aws/jsii/pull/5054"
        },
        {
            id: "jsii-types",
            label: "Related work: jsii type-resolution cache",
            href: "https://github.com/aws/jsii/pull/5055"
        },
        {
            id: "jsii-members",
            label: "Related work: jsii member lookup",
            href: "https://github.com/aws/jsii/pull/5056"
        },
        {
            id: "jsii-bundle",
            label: "Related work: jsii runtime bundle refinement",
            href: "https://github.com/aws/jsii/pull/5057"
        }
    ],
    relatedCapability: {
        label: "What changed for developers using AWS CDK and jsii",
        href: "/capabilities/#capability-aws-cloud-runtime"
    }
},
  zeroFindings,
  slowestShard,
  supportMatrix,
  turboLeanEssay,
  ashGithubActions,
  nixOnWindows,
];

export const legacyEntryPoints = [
  { id: "automated-security-helper", href: "/work/automated-security-helper/", kind: "case" },
  { id: "cloudformation-guard", href: "/work/cloudformation-guard/", kind: "case" },
  { id: "nix-windows", href: "/work/nix-windows/", kind: "case" },
  { id: "portable-frameworks", href: "/work/agent-systems/", kind: "case" },
  { id: "rules-js-pnp", href: "/blog/integrity-bound-yarn-pnp-for-bazel/", kind: "article" },
  { id: "lightpanda-svg", href: "/blog/typed-svg-dom/", kind: "article" },
  { id: "aws-labs-mcp", href: "/blog/aws-labs-mcp/", kind: "article" },
  { id: "cloud-runtime", href: "/blog/cloud-runtime/", kind: "article" },
] as const;

export function articleBySlug(slug: string) {
  return blogArticles.find((article) => article.slug === slug);
}

export function articlePath(article: BlogArticle) {
  return "/blog/" + article.slug + "/";
}

export function topicFor(article: BlogArticle) {
  return blogTopics.find((topic) => topic.id === article.topic)!;
}

// Connect essays by shared engineering questions, not their order in the catalog.
const editorialPairs: Readonly<Partial<Record<string, readonly [string, string]>>> = {
  "workspace-security": ["zero-findings", "security-feedback-where-you-work"],
  "one-definition-many-agent-tools": ["handoffs-that-carry-the-work", "aws-labs-mcp"],
  "reproducible-security-checks": ["zero-findings", "integrity-bound-yarn-pnp-for-bazel"],
  "security-feedback-where-you-work": ["zero-findings", "workspace-security"],
  "handoffs-that-carry-the-work": ["one-definition-many-agent-tools", "cloud-runtime"],
  "integrity-bound-yarn-pnp-for-bazel": ["reproducible-security-checks", "where-the-proof-stops"],
  "typed-svg-dom": ["aws-labs-mcp", "support-is-a-matrix"],
  "aws-labs-mcp": ["cloud-runtime", "typed-svg-dom"],
  "cloud-runtime": ["aws-labs-mcp", "handoffs-that-carry-the-work"],
  "zero-findings": ["security-feedback-where-you-work", "reproducible-security-checks"],
  "slowest-shard": ["support-is-a-matrix", "workspace-security"],
  "support-is-a-matrix": ["integrity-bound-yarn-pnp-for-bazel", "slowest-shard"],
  "where-the-proof-stops": ["reproducible-security-checks", "integrity-bound-yarn-pnp-for-bazel"],
};

export function relatedArticles(article: BlogArticle) {
  const choices = editorialPairs[article.slug]?.map(articleBySlug);
  if (choices?.every((choice): choice is BlogArticle => Boolean(choice) && choice?.slug !== article.slug)) return choices;
  const others = blogArticles.filter((candidate) => candidate.slug !== article.slug);
  return [...others.filter((candidate) => candidate.topic === article.topic), ...others.filter((candidate) => candidate.topic !== article.topic)].slice(0, 2);
}
