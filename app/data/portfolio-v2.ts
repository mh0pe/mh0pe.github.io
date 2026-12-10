import publicHistory from "./public-history-summary.json";

export type PublicUrl = `https://${string}`;

export type SystemFamily =
  | "security"
  | "cloud"
  | "agents"
  | "browser"
  | "durability";

export type ProofKind =
  | "release"
  | "pull-request"
  | "commit"
  | "branch"
  | "repository"
  | "documentation"
  | "test"
  | "profile"
  | "snapshot";

export type ContributionVerb =
  | "Led"
  | "Designed"
  | "Implemented"
  | "Reviewed"
  | "Contributed"
  | "Evaluated";

export type DeliveryState =
  | "Released"
  | "Merged"
  | "Open"
  | "Prototype"
  | "Superseded";

export type StatusDimension = "availability" | "adoption" | "maturity";

export type PortfolioStatusId =
  | "available-upstream-release"
  | "available-upstream"
  | "available-public-branch"
  | "available-public-fork"
  | "available-portfolio-repository"
  | "released-upstream"
  | "merged-upstream"
  | "upstream-review-active"
  | "upstream-review-closed"
  | "merged-portfolio"
  | "public-prototype"
  | "validated-implementation";

export interface PublicSourceDefinition {
  readonly label: string;
  readonly kind: Exclude<ProofKind, "test">;
  readonly href: PublicUrl;
}

export const publicSources = {
  githubMh0pe: {
    label: "GitHub profile, mh0pe",
    kind: "profile",
    href: "https://github.com/mh0pe",
  },
  githubAwsmadi: {
    label: "GitHub profile, awsmadi",
    kind: "profile",
    href: "https://github.com/awsmadi",
  },
  linkedinMadison: {
    label: "LinkedIn profile",
    kind: "profile",
    href: "https://www.linkedin.com/in/madisonhsteiner",
  },
  ashRepository: {
    label: "Automated Security Helper source code",
    kind: "repository",
    href: "https://github.com/awslabs/automated-security-helper",
  },
  ashDocumentation: {
    label: "Automated Security Helper documentation",
    kind: "documentation",
    href: "https://awslabs.github.io/automated-security-helper/",
  },
  ashRelease370: {
    label: "Automated Security Helper v3.7.0",
    kind: "release",
    href: "https://github.com/awslabs/automated-security-helper/releases/tag/v3.7.0",
  },
  ashRelease380: {
    label: "Automated Security Helper v3.8.0 release notes",
    kind: "release",
    href: "https://github.com/awslabs/automated-security-helper/releases/tag/v3.8.0",
  },
  ashPr727: {
    label: "ASH #727, task-led guides and generated references",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/727",
  },
  ashPr935: {
    label: "ASH #935, staged-file checks",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/935",
  },
  ashPr936: {
    label: "ASH #936, lighter command startup and benchmark",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/936",
  },
  ashPr951: {
    label: "ASH #951, less work on the commit path",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/951",
  },
  ashPr965: {
    label: "ASH #965, balanced test jobs based on measured durations",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/965",
  },
  ashPr969: {
    label: "ASH #969, first-scan tutorial with runnable checks",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/969",
  },
  ashPr970: {
    label: "ASH #970, repeatable scanner reference generation",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/970",
  },
  ashPr1091: {
    label: "ASH #1091, image input and delivery",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/1091",
  },
  ashPr1190: {
    label: "ASH #1190, image identity and reporting",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/1190",
  },
  ashPr1050: {
    label: "ASH #1050, scan history and trends",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/1050",
  },
  ashPr1150: {
    label: "ASH #1150, distinguish unobserved findings",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/1150",
  },
  ashPr1197: {
    label: "ASH #1197, keep completed-run history accurate",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/1197",
  },
  ashPr1138: {
    label: "ASH #1138, same-runner benchmark comparisons",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/1138",
  },
  ashBenchmarkNov28: {
    label: "Open the November 28 benchmark run",
    kind: "documentation",
    href: "https://github.com/awslabs/automated-security-helper/actions/runs/46102495049",
  },
  turboLeanMeasurement: {
    label: "Open my pinned TurboLean measurement",
    kind: "commit",
    href: "https://github.com/awsmadi/turbo-lean/commit/33edb2ddad34fcc6c7d834f1b4e6d17f51b2c0ae",
  },
  turboLeanCoverage: {
    label: "See the measured proof coverage",
    kind: "documentation",
    href: "https://github.com/awsmadi/turbo-lean/blob/33edb2ddad34fcc6c7d834f1b4e6d17f51b2c0ae/scripts/lcnf_coverage_results.json",
  },
  turboLeanCallClassification: {
    label: "Read the local-call proof classification change",
    kind: "commit",
    href: "https://github.com/awsmadi/turbo-lean/commit/99b5987c6adfb36d2fb27f04b2575d433b050a84",
  },
  turboLeanImporterRecheck: {
    label: "Read the proof-edit recheck change",
    kind: "commit",
    href: "https://github.com/awsmadi/turbo-lean/commit/5c71a577c5e1961eb5b6cbc8bc55ed5c4cc95a96",
  },
  turboLeanRoadmap: {
    label: "See the maintainer’s upstream follow-up",
    kind: "pull-request",
    href: "https://github.com/Th0rgal/turbo-lean/pull/493#issuecomment-7236488984",
  },
  leanSysDarwinCommit: {
    label: "Open my macOS implementation",
    kind: "commit",
    href: "https://github.com/mh0pe/lean-sys/commit/4c89eb435535e445770c909cb6af25b23e86a7d7",
  },
  leanSysDarwinReview: {
    label: "Follow the upstream lean-sys review",
    kind: "pull-request",
    href: "https://github.com/Th0rgal/lean-sys/pull/11",
  },
  ashPr331: {
    label: "ASH #331, integrations for 15 agent platforms",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/331",
  },
  ashPr456: {
    label: "ASH #456, workspace mode foundation",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/456",
  },
  ashPr460: {
    label: "ASH #460, validated workspace execution plan",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/460",
  },
  ashPr462: {
    label: "ASH #462, per-project execution and aggregation",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/462",
  },
  ashPr465: {
    label: "ASH #465, project-aware reporters",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/465",
  },
  ashPr472: {
    label: "ASH #472, workspace policy",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/472",
  },
  ashPr478: {
    label: "ASH #478, reporters and workspace policy integration",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/478",
  },
  ashPr477: {
    label: "ASH #477, operator-controlled MCP targets",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/477",
  },
  ashPr493: {
    label: "ASH #493, workspace-aware agent tools",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/493",
  },
  ashPr534: {
    label: "ASH #534, installable agent skills",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/534",
  },
  ashPr494: {
    label: "ASH #494, distributed execution and deployable targets",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/494",
  },
  ashPr501: {
    label: "ASH #501, nested ignore and scan-path integrity",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/501",
  },
  ashPr502: {
    label: "ASH #502, stable detect-secrets scan roots",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/502",
  },
  ashPr508: {
    label: "ASH #508, pinned scanner environment",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/508",
  },
  ashPr514: {
    label: "ASH #514, cdk-nag 3.x and per-target failures",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/514",
  },
  ashPr515: {
    label: "ASH #515, dependency upgrades grouped by blast radius",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/515",
  },
  guardRepository: {
    label: "CloudFormation Guard source code",
    kind: "repository",
    href: "https://github.com/aws-cloudformation/cloudformation-guard",
  },
  guardFork: {
    label: "CloudFormation Guard public fork",
    kind: "repository",
    href: "https://github.com/awsmadi/cloudformation-guard",
  },
  guardRelease321: {
    label: "CloudFormation Guard 3.2.1",
    kind: "release",
    href: "https://github.com/aws-cloudformation/cloudformation-guard/releases/tag/3.2.1",
  },
  guardRelease322: {
    label: "CloudFormation Guard 3.2.2 release notes",
    kind: "release",
    href: "https://github.com/aws-cloudformation/cloudformation-guard/releases/tag/3.2.2",
  },
  guardPr717: {
    label: "CloudFormation Guard #717, verdict integrity correction",
    kind: "pull-request",
    href: "https://github.com/aws-cloudformation/cloudformation-guard/pull/717",
  },
  guardPr720: {
    label: "Guard #720, historical review of four-valued outcomes",
    kind: "pull-request",
    href: "https://github.com/aws-cloudformation/cloudformation-guard/pull/720",
  },
  guardPr727: {
    label: "Guard #727, historical review of query and reporter behavior",
    kind: "pull-request",
    href: "https://github.com/aws-cloudformation/cloudformation-guard/pull/727",
  },
  guardPr747: {
    label: "Guard #747, range membership in policy lists",
    kind: "pull-request",
    href: "https://github.com/aws-cloudformation/cloudformation-guard/pull/747",
  },
  guardPr748: {
    label: "Guard #748, consistent non-finite number comparisons",
    kind: "pull-request",
    href: "https://github.com/aws-cloudformation/cloudformation-guard/pull/748",
  },
  guardPr749: {
    label: "Guard #749, preserve text around pattern replacements",
    kind: "pull-request",
    href: "https://github.com/aws-cloudformation/cloudformation-guard/pull/749",
  },
  guardPr750: {
    label: "Guard #750, match tests to the intended policy file",
    kind: "pull-request",
    href: "https://github.com/aws-cloudformation/cloudformation-guard/pull/750",
  },
  guardRulesPr287: {
    label: "Guard Rules Registry #287, assembled-pack assurance",
    kind: "pull-request",
    href: "https://github.com/aws-cloudformation/aws-guard-rules-registry/pull/287",
  },
  nixRepository: {
    label: "Nix upstream foundation",
    kind: "repository",
    href: "https://github.com/NixOS/nix",
  },
  nixFork: {
    label: "Nix Windows libstore implementation",
    kind: "branch",
    href: "https://github.com/awsmadi/nix/tree/feat/windows-builder-parity",
  },
  nixRecursiveImplementation: {
    label: "Nix recursive Windows implementation",
    kind: "branch",
    href: "https://github.com/awsmadi/nix/tree/feat/windows-recursive-nix-master",
  },
  nixPr16347: {
    label: "Nix #16347, Windows derivation builder",
    kind: "pull-request",
    href: "https://github.com/NixOS/nix/pull/16347",
  },
  nixPr16368: {
    label: "Nix #16368, whole-project Windows cross-build",
    kind: "pull-request",
    href: "https://github.com/NixOS/nix/pull/16368",
  },
  nixPr16411: {
    label: "Nix #16411, Windows libstore gate and output semantics",
    kind: "pull-request",
    href: "https://github.com/NixOS/nix/pull/16411",
  },
  nixPr16414: {
    label: "Nix #16414, recursive Nix on Windows",
    kind: "pull-request",
    href: "https://github.com/NixOS/nix/pull/16414",
  },
  nixPr16449: {
    label: "Nix #16449, portable process handle inheritance",
    kind: "pull-request",
    href: "https://github.com/NixOS/nix/pull/16449",
  },
  nixPr16451: {
    label: "Nix #16451, lossless Windows filenames and network paths",
    kind: "pull-request",
    href: "https://github.com/NixOS/nix/pull/16451",
  },
  nixPr16453: {
    label: "Nix #16453, explicit Windows network-isolation contract",
    kind: "pull-request",
    href: "https://github.com/NixOS/nix/pull/16453",
  },
  rigPr2387: {
    label: "Rig #2387, AWS-signed Anthropic model requests",
    kind: "pull-request",
    href: "https://github.com/0xPlaygrounds/rig/pull/2387",
  },
  nixShutdownCommit: {
    label: "Nix, coordinated recursive-build shutdown",
    kind: "commit",
    href: "https://github.com/awsmadi/nix/commit/05b5212724336d8625adb91c471ea4ac221aca96",
  },
  nixSocketCommit: {
    label: "Nix, Windows socket conversion and inheritance",
    kind: "commit",
    href: "https://github.com/awsmadi/nix/commit/686a596fa8c9b71dfb4938005632bba553608b5a",
  },
  nixValidationPr1: {
    label: "Nix Windows validation harness #1",
    kind: "pull-request",
    href: "https://github.com/nix-windows/nix-windows-demo/pull/1",
  },
  lightpandaRepository: {
    label: "Lightpanda browser source code",
    kind: "repository",
    href: "https://github.com/lightpanda-io/browser",
  },
  lightpandaPr2157: {
    label: "Lightpanda #2157, broad SVG prototype",
    kind: "pull-request",
    href: "https://github.com/lightpanda-io/browser/pull/2157",
  },
  lightpandaPr3012: {
    label: "Lightpanda #3012, SVG prototype chains",
    kind: "pull-request",
    href: "https://github.com/lightpanda-io/browser/pull/3012",
  },
  lightpandaPr3034: {
    label: "Lightpanda #3034, live SVG scalar values",
    kind: "pull-request",
    href: "https://github.com/lightpanda-io/browser/pull/3034",
  },
  lightpandaPr3030: {
    label: "Lightpanda #3030, transactional SVG collections",
    kind: "pull-request",
    href: "https://github.com/lightpanda-io/browser/pull/3030",
  },
  lightpandaPr3033: {
    label: "Lightpanda #3033, analytic SVG geometry",
    kind: "pull-request",
    href: "https://github.com/lightpanda-io/browser/pull/3033",
  },
  lightpandaPr3031: {
    label: "Lightpanda #3031, structural SVG DOM",
    kind: "pull-request",
    href: "https://github.com/lightpanda-io/browser/pull/3031",
  },
  lightpandaPr3029: {
    label: "Lightpanda #3029, typed SVG resources",
    kind: "pull-request",
    href: "https://github.com/lightpanda-io/browser/pull/3029",
  },
  lightpandaPr3032: {
    label: "Lightpanda #3032, deterministic SVG text DOM",
    kind: "pull-request",
    href: "https://github.com/lightpanda-io/browser/pull/3032",
  },
  lightpandaCompleteBranch: {
    label: "Complete seven-layer SVG implementation",
    kind: "branch",
    href: "https://github.com/mh0pe/browser/tree/codex/svg-07-text",
  },
  baseRepository: {
    label: "BASE public source code",
    kind: "repository",
    href: "https://github.com/mh0pe/base-v1",
  },
  carlRepository: {
    label: "CARL public source code",
    kind: "repository",
    href: "https://github.com/mh0pe/carl",
  },
  carlDecisions: {
    label: "How CARL records and recalls decisions",
    kind: "repository",
    href: "https://github.com/mh0pe/carl#decisions",
  },
  paulRepository: {
    label: "PAUL public source code",
    kind: "repository",
    href: "https://github.com/mh0pe/paul",
  },
  seedRepository: {
    label: "SEED public source code",
    kind: "repository",
    href: "https://github.com/mh0pe/seed",
  },
  basePr2: {
    label: "BASE #2, state and integration hardening",
    kind: "pull-request",
    href: "https://github.com/mh0pe/base-v1/pull/2",
  },
  carlPr2: {
    label: "CARL #2, session configuration seeding",
    kind: "pull-request",
    href: "https://github.com/mh0pe/carl/pull/2",
  },
  carlPr3: {
    label: "CARL #3, schema validation compatibility",
    kind: "pull-request",
    href: "https://github.com/mh0pe/carl/pull/3",
  },
  paulPr1: {
    label: "PAUL #1, portable native-plugin integration",
    kind: "pull-request",
    href: "https://github.com/mh0pe/paul/pull/1",
  },
  seedPr1: {
    label: "SEED #1, portable workflow integration",
    kind: "pull-request",
    href: "https://github.com/mh0pe/seed/pull/1",
  },
  openaiPluginsRepository: {
    label: "OpenAI Plugins source code",
    kind: "repository",
    href: "https://github.com/openai/plugins",
  },
  pluginsFork: {
    label: "OpenAI Plugins public fork",
    kind: "repository",
    href: "https://github.com/mh0pe/plugins",
  },
  pluginsCommit4dd70c4: {
    label: "GitHub plugin 0.1.7, template-aware creation",
    kind: "commit",
    href: "https://github.com/mh0pe/plugins/commit/4dd70c45672d72aa5b4d4c7e2737a7cf32faa4e2",
  },
  rulesJsRepository: {
    label: "rules_js source code",
    kind: "repository",
    href: "https://github.com/aspect-build/rules_js",
  },
  rulesJsPr2957: {
    label: "rules_js #2957, Yarn PnP importer",
    kind: "pull-request",
    href: "https://github.com/aspect-build/rules_js/pull/2957",
  },
  rulesJsBranch: {
    label: "Exact public Yarn PnP implementation branch",
    kind: "branch",
    href: "https://github.com/mh0pe/rules_js/tree/codex/yarn-lock-repo-cache-v2.3.7",
  },
  awsLabsMcpRepository: {
    label: "AWS Labs MCP source code",
    kind: "repository",
    href: "https://github.com/awslabs/mcp",
  },
  awsLabsMcpFork: {
    label: "AWS Labs MCP public fork",
    kind: "repository",
    href: "https://github.com/awsmadi/mcp",
  },
  awsLabsMcpPr2586: {
    label: "AWS Labs MCP #2586, richer document loading",
    kind: "pull-request",
    href: "https://github.com/awslabs/mcp/pull/2586",
  },
  awsLabsMcpPr2645: {
    label: "AWS Labs MCP #2645, Streamable HTTP and SSE",
    kind: "pull-request",
    href: "https://github.com/awslabs/mcp/pull/2645",
  },
  awsLabsMcpPr2658: {
    label: "AWS Labs MCP #2658, document asset extraction",
    kind: "pull-request",
    href: "https://github.com/awslabs/mcp/pull/2658",
  },
  awsLabsMcpPr2740: {
    label: "AWS Labs MCP #2740, isolated browser sessions",
    kind: "pull-request",
    href: "https://github.com/awslabs/mcp/pull/2740",
  },
  awsCdkRepository: {
    label: "AWS CDK source code",
    kind: "repository",
    href: "https://github.com/aws/aws-cdk",
  },
  awsCdkCliRepository: {
    label: "AWS CDK CLI source code",
    kind: "repository",
    href: "https://github.com/aws/aws-cdk-cli",
  },
  jsiiRepository: {
    label: "jsii source code",
    kind: "repository",
    href: "https://github.com/aws/jsii",
  },
  awsCdkCliPr1063: {
    label: "AWS CDK CLI #1063, visible Fn::ForEach changes",
    kind: "pull-request",
    href: "https://github.com/aws/aws-cdk-cli/pull/1063",
  },
  awsCdkCliPr1457: {
    label: "AWS CDK CLI #1457, QuickSight hotswap",
    kind: "pull-request",
    href: "https://github.com/aws/aws-cdk-cli/pull/1457",
  },
  awsCdkPr36801: {
    label: "AWS CDK #36801, looped CloudFormation resources",
    kind: "pull-request",
    href: "https://github.com/aws/aws-cdk/pull/36801",
  },
  awsCdkPr38675: {
    label: "AWS CDK #38675, executable documentation contract",
    kind: "pull-request",
    href: "https://github.com/aws/aws-cdk/pull/38675",
  },
  jsiiPr5054: {
    label: "jsii #5054, promise cleanup",
    kind: "pull-request",
    href: "https://github.com/aws/jsii/pull/5054",
  },
  jsiiPr5055: {
    label: "jsii #5055, cached type lookup",
    kind: "pull-request",
    href: "https://github.com/aws/jsii/pull/5055",
  },
  jsiiPr5056: {
    label: "jsii #5056, indexed member lookup",
    kind: "pull-request",
    href: "https://github.com/aws/jsii/pull/5056",
  },
  jsiiPr5057: {
    label: "jsii #5057, smaller runtime bundle",
    kind: "pull-request",
    href: "https://github.com/aws/jsii/pull/5057",
  },
  ashPr640: {
    label: "ASH #640, explicit scan-completeness results",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/640",
  },
  ashPr669: {
    label: "ASH #669, consolidated install-validation coverage",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/669",
  },
  ashPr670: {
    label: "ASH #670, explicit CI publication inventory",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/670",
  },
  ashPr678: {
    label: "ASH #678, derived references and effective regression gates",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/678",
  },
  ashPr680: {
    label: "ASH #680, references generated from registered interfaces",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/680",
  },
  ashPr689: {
    label: "ASH #689, reference and reporter-inventory consistency",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/689",
  },
  ashPr691: {
    label: "ASH #691, configuration intent through plugin execution",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/691",
  },
  ashPr696: {
    label: "ASH #696, stale scanner-data handling",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/696",
  },
  ashPr707: {
    label: "ASH #707, code-aware security exceptions",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/707",
  },
  ashPr710: {
    label: "ASH #710, repeatable command inputs",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/710",
  },
  ashPr712: {
    label: "ASH #712, shared configuration with explicit overrides",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/712",
  },
  ashPr717: {
    label: "ASH #717, reviewable user-facing output",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/717",
  },
  ashPr737: {
    label: "ASH #737, predictable scanner execution",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/737",
  },
  ashPr759: {
    label: "ASH #759, explicit dependency-audit outcomes",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/759",
  },
  ashPr765: {
    label: "ASH #765, Yarn advisory interpretation",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/765",
  },
  ashPr767: {
    label: "ASH #767, pnpm advisory interpretation",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/767",
  },
  ashPr740: {
    label: "ASH #740, verified tool distribution",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/740",
  },
  ashPr763: {
    label: "ASH #763, verified agent-tool installation",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/763",
  },
  ashPr766: {
    label: "ASH #766, configuration-aware dependency installation",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/766",
  },
  ashPr777: {
    label: "ASH #777, version-aligned tool and license records",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/777",
  },
  ashPr757: {
    label: "ASH #757, optional scanner isolation",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/757",
  },
  ashPr784: {
    label: "ASH #784, operator-owned configuration policy",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/784",
  },
  ashPr786: {
    label: "ASH #786, bounded Linux scanner access",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/786",
  },
  ashPr793: {
    label: "ASH #793, least-privilege macOS scanning",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/793",
  },
  ashPr795: {
    label: "ASH #795, scoped input reading and conversion",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/795",
  },
  ashPr804: {
    label: "ASH #804, task-led documentation and checked examples",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/804",
  },
  ashPr661: {
    label: "ASH #661, workspace coverage and reporting",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/661",
  },
  ashPr665: {
    label: "ASH #665, scoped agent access",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/665",
  },
  ashPr673: {
    label: "ASH #673, dependency declarations and configuration boundaries",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/673",
  },
  ashPr687: {
    label: "ASH #687, package-specific risk acceptance",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/687",
  },
  ashPr690: {
    label: "ASH #690, reliable scan-result progress",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/690",
  },
  ashPr692: {
    label: "ASH #692, verified offline base-image reuse",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/692",
  },
  ashPr693: {
    label: "ASH #693, scanner database freshness",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/693",
  },
  ashPr699: {
    label: "ASH #699, bounded Windows result-read retries",
    kind: "pull-request",
    href: "https://github.com/awslabs/automated-security-helper/pull/699",
  },
  publicHistorySnapshot: {
    label: "Public contribution summary",
    kind: "snapshot",
    href: "https://github.com/mh0pe/mh0pe.github.io/blob/main/app/data/public-history-summary.json",
  },
} as const satisfies Readonly<Record<string, PublicSourceDefinition>>;

export type PublicSourceId = keyof typeof publicSources;

export type PublicSourceUrlMap = {
  readonly [SourceId in PublicSourceId]: (typeof publicSources)[SourceId]["href"];
};

export const publicSourceUrls = Object.fromEntries(
  Object.entries(publicSources).map(([id, source]) => [id, source.href]),
) as PublicSourceUrlMap;

export interface ProofVocabularyEntry {
  readonly id: ProofKind;
  readonly label: string;
  readonly establishes: string;
  readonly doesNotEstablish: string;
}

export const proofVocabulary = [
  {
    id: "release",
    label: "Release",
    establishes:
      "A named version made the linked capability available in a published upstream release.",
    doesNotEstablish:
      "Production adoption, customer outcomes, or employer endorsement.",
  },
  {
    id: "pull-request",
    label: "Reviewed change (pull request)",
    establishes:
      "The implementation, review history, author record, and integration state visible on the linked pull request.",
    doesNotEstablish:
      "Upstream availability unless the pull request is merged, or release availability unless a release is linked.",
  },
  {
    id: "commit",
    label: "Code revision (commit)",
    establishes:
      "The exact code and files present at an immutable public revision.",
    doesNotEstablish:
      "Upstream integration, release, or use outside that codebase.",
  },
  {
    id: "branch",
    label: "Public implementation (branch)",
    establishes:
      "An inspectable capability at a named public implementation location.",
    doesNotEstablish:
      "Upstream adoption; branch contents can also move after the observation date.",
  },
  {
    id: "repository",
    label: "Project source code (repository)",
    establishes:
      "The public source location and surrounding project context.",
    doesNotEstablish:
      "Authorship of every file, upstream adoption, or production use.",
  },
  {
    id: "documentation",
    label: "Documentation",
    establishes:
      "The documented interface, intended behavior, or supported workflow.",
    doesNotEstablish:
      "Runtime behavior beyond what code, tests, or a release separately demonstrate.",
  },
  {
    id: "test",
    label: "Automated check (test)",
    establishes:
      "An executable expectation and the behavior that the public test covers.",
    doesNotEstablish:
      "Production use or behavior outside the tested conditions.",
  },
  {
    id: "profile",
    label: "Profile",
    establishes:
      "The linked public identity or professional context.",
    doesNotEstablish:
      "Authorship, adoption, or outcomes for a particular implementation.",
  },
  {
    id: "snapshot",
    label: "Contribution summary",
    establishes:
      "A reproducible count from the linked public contribution summary.",
    doesNotEstablish:
      "Activity outside the documented public collection scope.",
  },
] as const satisfies readonly ProofVocabularyEntry[];

export interface StatusVocabularyEntry {
  readonly id: PortfolioStatusId;
  readonly dimension: StatusDimension;
  readonly label: string;
  readonly definition: string;
}

export const statusVocabulary = [
  {
    id: "available-upstream-release",
    dimension: "availability",
    label: "Available in an original project release",
    definition:
      "The capability is present in a linked, published release from the original project.",
  },
  {
    id: "available-upstream",
    dimension: "availability",
    label: "Available in the original project",
    definition:
      "The capability is integrated into the original project's public code, whether or not a separate release is linked.",
  },
  {
    id: "available-public-branch",
    dimension: "availability",
    label: "Available in public code",
    definition:
      "The implementation can be inspected at the linked working version or reviewed change.",
  },
  {
    id: "available-public-fork",
    dimension: "availability",
    label: "Available in an independent public version",
    definition:
      "The capability remains usable in public code while adoption by the original project is still open or has concluded.",
  },
  {
    id: "available-portfolio-repository",
    dimension: "availability",
    label: "Available in the portfolio's public code",
    definition:
      "The capability is maintained in linked public code for this body of work.",
  },
  {
    id: "released-upstream",
    dimension: "adoption",
    label: "Released by the original project",
    definition:
      "The original project's maintainers integrated the work and included it in a named release.",
  },
  {
    id: "merged-upstream",
    dimension: "adoption",
    label: "Integrated by the original project",
    definition: "The original project integrated the linked reviewed change.",
  },
  {
    id: "upstream-review-active",
    dimension: "adoption",
    label: "Under review by the original project",
    definition:
      "A public implementation is available while the original project's review remains open.",
  },
  {
    id: "upstream-review-closed",
    dimension: "adoption",
    label: "Original project review concluded",
    definition:
      "The original project's review concluded, while the linked public implementation remains available and usable.",
  },
  {
    id: "merged-portfolio",
    dimension: "adoption",
    label: "Integrated in the portfolio's public code",
    definition:
      "The change is integrated and usable in the linked public code.",
  },
  {
    id: "public-prototype",
    dimension: "maturity",
    label: "Public prototype",
    definition:
      "The implementation demonstrates the architecture in public source and is presented as exploratory work.",
  },
  {
    id: "validated-implementation",
    dimension: "maturity",
    label: "Validated implementation",
    definition:
      "The public change includes executable checks or review evidence for the stated behavior.",
  },
] as const satisfies readonly StatusVocabularyEntry[];

export interface ProfileLink {
  readonly id: "mh0pe" | "awsmadi" | "linkedin";
  readonly label: string;
  readonly display: string;
  readonly ariaLabel: string;
  readonly sourceId: PublicSourceId;
  readonly href: PublicUrl;
}

export const profileLinks = [
  {
    id: "mh0pe",
    label: "GitHub, mh0pe",
    display: "GitHub · mh0pe",
    ariaLabel: "Madison Hope Steiner on GitHub as mh0pe",
    sourceId: "githubMh0pe",
    href: publicSources.githubMh0pe.href,
  },
  {
    id: "awsmadi",
    label: "GitHub, awsmadi",
    display: "GitHub · awsmadi",
    ariaLabel: "Madison Hope Steiner on GitHub as awsmadi",
    sourceId: "githubAwsmadi",
    href: publicSources.githubAwsmadi.href,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    display: "LinkedIn",
    ariaLabel: "Madison Hope Steiner on LinkedIn",
    sourceId: "linkedinMadison",
    href: publicSources.linkedinMadison.href,
  },
] as const satisfies readonly ProfileLink[];

export interface SyndicationProfile {
  readonly id: "devto" | "hashnode" | "hackernoon" | "dailydev";
  readonly display: string;
  readonly ariaLabel: string;
  readonly href: PublicUrl;
}

/** Where the essays are republished. Each copy names this site as canonical. */
export const syndicationProfiles = [
  {
    id: "devto",
    display: "DEV · mh0pe",
    ariaLabel: "Madison Hope Steiner's essays on DEV",
    href: "https://dev.to/mh0pe",
  },
  {
    id: "hashnode",
    display: "Hashnode · mh0pe",
    ariaLabel: "Madison Hope Steiner's essays on Hashnode",
    href: "https://hashnode.com/@mh0pe",
  },
  {
    id: "hackernoon",
    display: "HackerNoon · mh0pe",
    ariaLabel: "Madison Hope Steiner on HackerNoon",
    href: "https://hackernoon.com/u/mh0pe",
  },
  {
    id: "dailydev",
    display: "daily.dev · mh0pe",
    ariaLabel: "Madison Hope Steiner on daily.dev",
    href: "https://daily.dev/mh0pe",
  },
] as const satisfies readonly SyndicationProfile[];

export interface PortfolioIdentity {
  readonly name: string;
  readonly role: string;
  readonly roleSourceId: PublicSourceId;
  readonly roleBasis: string;
  readonly eyebrow: string;
  readonly brandLine: string;
  readonly headline: string;
  readonly introduction: string;
  readonly awsContext: string;
  readonly proofStandard: string;
  readonly independenceNote: string;
}

export const portfolioIdentity = {
  name: "Madison Hope Steiner",
  role: "Principal AI Architect",
  roleSourceId: "linkedinMadison",
  roleBasis: "As a Principal AI Architect, I work across AI systems, cloud platforms, security, and organizational design.",
  eyebrow: "Principal AI Architect",
  brandLine: "Bringing Hope to distributed systems at enterprise scale.",
  headline: "I help teams build and run AI, security, and cloud systems.",
  introduction:
    "My work spans architecture and hands-on implementation. These projects show what changed and how it works.",
  awsContext:
    "Open-source work across AWS security and developer tooling builds on strong upstream foundations and reflects public collaboration with project maintainers.",
  proofStandard:
    "The public record establishes implementation and integration state. It does not by itself imply production adoption, customer outcomes, or employer endorsement.",
  independenceNote:
    "Personal portfolio. The work and views here are my own, not statements made on behalf of any current or former employer.",
} as const satisfies PortfolioIdentity;

export interface OrganizationContext {
  readonly id: string;
  readonly label: string;
  readonly scope: string;
  readonly careerContextSourceId: "linkedinMadison";
  readonly observedAt: "2026-07-23";
  readonly basis: "self-reported-scope-with-public-profile-context";
}

export const organizationContexts = [
  {
    id: "payments-network",
    label: "Global payments network",
    scope:
      "I built tokenized-asset platform architecture for an enterprise payments network.",
    careerContextSourceId: "linkedinMadison",
    observedAt: "2026-07-23",
    basis: "self-reported-scope-with-public-profile-context",
  },
  {
    id: "financial-institution",
    label: "Major U.S. financial institution",
    scope:
      "I supported acquisition-related platform delivery, regulatory remediation, and security engineering.",
    careerContextSourceId: "linkedinMadison",
    observedAt: "2026-07-23",
    basis: "self-reported-scope-with-public-profile-context",
  },
  {
    id: "mobility-manufacturer",
    label: "Global automotive and mobility manufacturer",
    scope:
      "I worked on data-lake foundations for a global automotive and mobility manufacturer.",
    careerContextSourceId: "linkedinMadison",
    observedAt: "2026-07-23",
    basis: "self-reported-scope-with-public-profile-context",
  },
  {
    id: "vehicle-manufacturer",
    label: "International vehicle manufacturer",
    scope: "I worked on data-lake foundations for an international vehicle manufacturer.",
    careerContextSourceId: "linkedinMadison",
    observedAt: "2026-07-23",
    basis: "self-reported-scope-with-public-profile-context",
  },
  {
    id: "investment-manager",
    label: "Global investment manager",
    scope:
      "I built out and streamlined the AWS account provisioning process for a global investment manager.",
    careerContextSourceId: "linkedinMadison",
    observedAt: "2026-07-23",
    basis: "self-reported-scope-with-public-profile-context",
  },
] as const satisfies readonly OrganizationContext[];

export const organizationContextNote =
  "These are my descriptions of the scope I supported. The linked public profile provides career context rather than independent verification of individual outcomes.";

export const employerIdentityNote =
  "Employer identification only. All trademarks remain the property of their respective owners and do not imply endorsement.";

export const accountLinkedContributionNote =
  "The account-linked total includes assistant-opened changes associated with mh0pe or awsmadi. Their recorded authors remain distinct.";

export interface PublicRecordSnapshot {
  readonly publicOnly: true;
  readonly observedAt: string;
  readonly publicSince: number;
  readonly authoredMergedPullRequests: number;
  readonly attributedMergedPullRequests: number;
  readonly mergedPullRequestTargetRepositories: number;
  readonly allSubmittedPullRequestTargetRepositories: number;
  readonly basis: string;
}

export const publicRecordSnapshot = {
  publicOnly: true,
  observedAt: publicHistory.cutoff_date,
  publicSince: 2014,
  authoredMergedPullRequests: publicHistory.combined.merged_authored_pull_requests,
  attributedMergedPullRequests: publicHistory.combined.merged_attributed_contribution_pull_requests,
  mergedPullRequestTargetRepositories: publicHistory.presentation.merged_authored_pr_target_repositories,
  allSubmittedPullRequestTargetRepositories: publicHistory.combined.distinct_pr_target_repositories,
  basis:
    "Generated from the public-only mh0pe and awsmadi GitHub history using the authorship, attribution, and repository-scope rules in public-history-summary.json.",
} as const satisfies PublicRecordSnapshot;

export interface OutcomeSummary {
  readonly id:
    | "workspace-orchestration"
    | "agent-integration-contract"
    | "reviewable-svg-stack"
    | "public-contribution-record";
  readonly value: string;
  readonly label: string;
  readonly title: string;
  readonly summary: string;
  readonly sourceIds: readonly PublicSourceId[];
  readonly proofKind: ProofKind;
  readonly proofHref?: `/${string}`;
  readonly proofLabel?: string;
  readonly evidenceNote?: string;
}

export type FourOutcomeSummaries = readonly [
  OutcomeSummary,
  OutcomeSummary,
  OutcomeSummary,
  OutcomeSummary,
];

export const outcomeSummaries = [
  {
    id: "workspace-orchestration",
    value: "One",
    label: "governed workspace across many projects",
    title: "Coordinate security across projects without losing ownership.",
    summary:
      "One workspace plan keeps each project's policy, boundaries, and failure state visible.",
    sourceIds: [
      "ashRelease370",
      "ashPr456",
      "ashPr460",
      "ashPr462",
      "ashPr465",
      "ashPr472",
      "ashPr478",
    ],
    proofKind: "release",
    proofHref: "/work/automated-security-helper/#source",
  },
  {
    id: "agent-integration-contract",
    value: "15",
    label: "AI coding tools in the original integration change",
    title: "Generate native configurations from shared input.",
    summary:
      "Explicit backends map shared guidance and MCP settings into each tool's format. Drift checks, schemas, and available native validators test different parts of the result.",
    sourceIds: ["ashPr331"],
    proofKind: "pull-request",
  },
  {
    id: "reviewable-svg-stack",
    value: "7",
    label: "Graphics capabilities integrated into Lightpanda",
    title: "Add typed SVG values and geometry queries.",
    summary:
      "Lightpanda merged all seven ordered layers, so each capability could be tested and reviewed independently.",
    sourceIds: [
      "lightpandaPr3012",
      "lightpandaPr3034",
      "lightpandaPr3030",
      "lightpandaPr3033",
      "lightpandaPr3031",
      "lightpandaPr3029",
      "lightpandaPr3032",
    ],
    proofKind: "pull-request",
    proofHref: "/capabilities/#capability-lightpanda-svg",
  },
  {
    id: "public-contribution-record",
    value: String(publicRecordSnapshot.authoredMergedPullRequests),
    label: "Authored contributions accepted",
    title: "Contribute across systems other teams depend on.",
    summary:
      `The public record connects ${publicRecordSnapshot.authoredMergedPullRequests} merged pull requests authored as mh0pe or awsmadi to the systems, reviews, and code behind them.`,
    sourceIds: ["publicHistorySnapshot"],
    proofKind: "snapshot",
    proofHref: "/proof/#public-record",
    proofLabel: "Explore the contributions",
    evidenceNote:
      "Assistant-opened changes linked to my accounts are retained separately from pull requests authored as mh0pe or awsmadi.",
  },
] as const satisfies FourOutcomeSummaries;

export const flagshipStageNames = [
  "Pressure",
  "Constraint",
  "Decision",
  "Implementation",
  "State",
  "Proof",
] as const;

export type FlagshipStageName = (typeof flagshipStageNames)[number];

export interface FlagshipStage<
  Name extends FlagshipStageName = FlagshipStageName,
> {
  readonly name: Name;
  readonly index: string;
  readonly title: string;
  readonly body: string;
  readonly points?: readonly string[];
  readonly sourceIds: readonly PublicSourceId[];
  readonly claimIds?: readonly string[];
}

export type AuditableLoadPathStages = readonly [
  FlagshipStage<"Pressure">,
  FlagshipStage<"Constraint">,
  FlagshipStage<"Decision">,
  FlagshipStage<"Implementation">,
  FlagshipStage<"State">,
  FlagshipStage<"Proof">,
];

export type CaseStudyId =
  | "automated-security-helper"
  | "cloudformation-guard"
  | "nix-windows"
  | "agent-systems";

export interface EvidenceClaim {
  readonly id: string;
  readonly outcome: string;
  readonly contribution: ContributionVerb;
  readonly state: DeliveryState;
  readonly availability: string;
  readonly adoption: string;
  readonly maturity: string;
  readonly sourceIds: readonly PublicSourceId[];
  readonly observedAt: string;
  readonly publicOnly: true;
}

export interface CaseStudy {
  readonly id: CaseStudyId;
  readonly family: SystemFamily;
  readonly eyebrow: string;
  readonly title: string;
  readonly repository: string;
  readonly repositorySourceId: PublicSourceId;
  readonly period: string;
  readonly cardHeadline: string;
  readonly plainResult: string;
  readonly audience: string;
  readonly proofState: string;
  readonly operatingResult: string;
  readonly responsibility: string;
  readonly contributionSummary: string;
  readonly summary: string;
  readonly recentWork?: readonly {
    readonly title: string;
    readonly summary: string;
    readonly sourceId: PublicSourceId;
    readonly linkLabel: string;
  }[];
  readonly claims: readonly EvidenceClaim[];
  readonly stages: AuditableLoadPathStages;
}

export const automatedSecurityHelperFlagship = {
  id: "automated-security-helper",
  family: "security",
  eyebrow: "Security across many projects",
  title: "Automated Security Helper",
  repository: "awslabs/automated-security-helper",
  repositorySourceId: "ashRepository",
  period: "Public contribution activity · 2024 to 2026",
  cardHeadline: "Security at scale, with ownership intact.",
  plainResult:
    "ASH can scan projects in a shared workspace and retain each project's identity, configuration, and result in the combined report.",
  audience:
    "Platform and security teams responsible for many projects, tools, and agent-driven workflows.",
  proofState:
    "ASH v3.7.0 introduced workspace orchestration. Version 3.8.0 makes incomplete checks and stale scanner data visible. More recent work on the main branch treats container images as distinct scan targets and keeps missing observations from reading as fixes.",
  operatingResult:
    "Teams can plan, scan, and report on a multi-project workspace as one governed system, with traceable project results and recorded failures.",
  responsibility:
    "I led the architecture and implementation of workspace orchestration and agent integrations, then strengthened execution boundaries, repeatability, result integrity, and distributed operation.",
  contributionSummary: "Workspace orchestration and AI integrations, with shared security policy, scoped access, and clear, actionable results.",
  summary:
    "One governed workflow helps teams plan, run, and trace security checks across many projects.",
  recentWork: [
    {
      title: "Know which image was scanned.",
      summary: "An image scan now carries the identity of the image it inspected, separate from the source directory and the tag someone submitted.",
      sourceId: "ashPr1190",
      linkLabel: "Image identity: PR #1190",
    },
    {
      title: "Distinguish a missing finding from a fix.",
      summary: "When the scanner did not evaluate the next run, the history can say it did not observe the finding instead of claiming it went away.",
      sourceId: "ashPr1150",
      linkLabel: "Finding history: PR #1150",
    },
    {
      title: "Give performance a fair comparison.",
      summary: "CI times the current change, its parent, and the latest release on the same runner with the same fixtures.",
      sourceId: "ashPr1138",
      linkLabel: "Benchmark comparison: PR #1138",
    },
  ],
  claims: [
    {
      id: "ash-workspace-release",
      outcome: "Multi-project workspace orchestration is available in ASH v3.7.0.",
      contribution: "Implemented",
      state: "Released",
      availability: "Available in the linked upstream release.",
      adoption: "Merged upstream and included in ASH v3.7.0.",
      maturity: "Release-backed implementation with public review history.",
      sourceIds: [
        "ashRelease370",
        "ashPr456",
        "ashPr460",
        "ashPr462",
        "ashPr465",
        "ashPr472",
        "ashPr478",
      ],
      observedAt: "2026-09-03",
      publicOnly: true,
    },
    {
      id: "ash-agent-integrations",
      outcome: "The original ASH #331 change generated integrations for fifteen agent platforms from shared input.",
      contribution: "Implemented",
      state: "Merged",
      availability: "Available in the upstream ASH project.",
      adoption: "Merged upstream in ASH #331.",
      maturity: "Drift checks cover generated files; schema and native-tool checks cover selected outputs. Those checks establish different things.",
      sourceIds: ["ashPr331"],
      observedAt: "2026-09-03",
      publicOnly: true,
    },
    {
      id: "ash-distributed-execution",
      outcome: "Teams can split security scanners across AWS execution targets and combine their results without losing per-target failures.",
      contribution: "Implemented",
      state: "Merged",
      availability: "Available in the upstream ASH project.",
      adoption:
        "Merged upstream in ASH #494 and #514.",
      maturity: "Validated implementation with explicit target-failure coverage.",
      sourceIds: ["ashPr494", "ashPr514"],
      observedAt: "2026-09-19",
      publicOnly: true,
    },
    {
      id: "ash-workspace-agent-tools",
      outcome: "Coding agents can discover a workspace, scan its projects, and return results with project identity intact.",
      contribution: "Implemented",
      state: "Merged",
      availability: "Available in upstream ASH for local workspace scans.",
      adoption: "Merged upstream in ASH #493; installable agent skills followed in #534.",
      maturity: "Validated workspace tools with project-level progress and generated-integration checks.",
      sourceIds: ["ashPr493", "ashPr534"],
      observedAt: "2026-09-19",
      publicOnly: true,
    },
    {
      id: "ash-result-integrity",
      outcome: "Security reports keep package identity and coverage clear across npm, Yarn, and pnpm, distinguishing findings from checks that could not complete.",
      contribution: "Implemented",
      state: "Merged",
      availability: "Available on the upstream main branch.",
      adoption: "Earlier reporting work is extended by ASH #737, #759, #765, and #767, merged into main on October 7 and 8, 2026.",
      maturity: "The linked reviews document checks for skipped projects, atomic writes, Windows read retries, explicit process environments, and runtime offline decisions. npm, Yarn, and pnpm findings retain installed versions and advisory ranges; audit errors remain distinct from findings. Offline audits have separate warning or skip behavior, not a promise of current advisory coverage. Package-instance paths require npm v2+ lockfiles; ambiguous copies remain unsuppressed.",
      sourceIds: ["ashPr661", "ashPr673", "ashPr687", "ashPr690", "ashPr699", "ashPr737", "ashPr759", "ashPr765", "ashPr767"],
      observedAt: "2026-10-11",
      publicOnly: true,
    },
    {
      id: "ash-scoped-agent-access",
      outcome: "Remote agents operate within explicitly granted paths while workspace tools retain session and profile context.",
      contribution: "Implemented",
      state: "Merged",
      availability: "Available on the upstream main branch.",
      adoption: "Integrated in ASH #665.",
      maturity: "Remote access defaults to denied without a grant; neighboring session directories are refused. Session names separate work, not authenticate callers. Local command-line transport retains its existing access model.",
      sourceIds: ["ashPr665"],
      observedAt: "2026-10-01",
      publicOnly: true,
    },
    {
      id: "ash-repeatable-environments",
      outcome: "Teams can reuse verified tools and base images, with installed versions connected to their source and license records.",
      contribution: "Implemented",
      state: "Merged",
      availability: "Available on the upstream main branch.",
      adoption: "ASH #669 and #670 merged September 29, 2026. The environment work in #692 and #693 is extended by #740, #763, #766, and #777, merged October 7 and 8.",
      maturity: "The linked reviews document selected download and reusable-binary hash checks, with image tool versions tied to license records. Agent-tool checks include an offline validator, not a logged-in agent session. Hashes establish byte identity, not universal publisher attestation; one CLI pin uses a measured digest. Source-pointer licensing sufficiency remains a maintainer/legal decision. Base-image checks are not whole-image assurance. PR reviews report 113 validation combinations retained across 33 jobs, not measured time savings. An explicit artifact/cache publication inventory guards supported workflow sites, not every possible upload path.",
      sourceIds: ["ashPr692", "ashPr693", "ashPr740", "ashPr763", "ashPr766", "ashPr777", "ashPr669", "ashPr670"],
      observedAt: "2026-10-11",
      publicOnly: true,
    },
    {
      id: "ash-completeness-implementation",
      outcome: "Teams can distinguish complete checks from incomplete coverage or outdated scanner information while retaining the findings.",
      contribution: "Implemented",
      state: "Released",
      availability: "Available in ASH v3.8.0.",
      adoption: "ASH #640 and #696 are named in the v3.8.0 release notes.",
      maturity: "Coverage and declared scanner-data age limits inform scan decisions, with structured reasons and explicit overrides. Valid rule CVSS scores inform severity; malformed GitLab findings are isolated, and container/Nix runs discard stale artifacts before execution unless reuse is requested. Coverage checks follow reported scanner status and target counts; they do not establish that every scanner or converter failure is detected. Age checks cover supported databases and rulesets, not every external input.",
      sourceIds: ["ashPr640", "ashPr696", "ashRelease380"],
      observedAt: "2026-11-21",
      publicOnly: true,
    },
    {
      id: "ash-shared-policy",
      outcome: "Teams can reuse a security baseline and repeat a command without maintaining a second set of options.",
      contribution: "Implemented",
      state: "Merged",
      availability: "Available on the upstream main branch.",
      adoption: "ASH #691 merged into main on October 1, 2026; #710 and #712 followed on October 5 and 6.",
      maturity: "Configuration aliases and overrides reach configured plugin instances through their declared names. Inheritance uses local files with explicit precedence and confined paths; command templates derive from the commands' own parameters. This does not add remote policy retrieval or a new agent protocol.",
      sourceIds: ["ashPr710", "ashPr712", "ashPr691"],
      observedAt: "2026-10-11",
      publicOnly: true,
    },
    {
      id: "ash-code-aware-exceptions",
      outcome: "Approved exceptions can remain attached to a named function or class as nearby code changes.",
      contribution: "Implemented",
      state: "Merged",
      availability: "Available on the upstream main branch.",
      adoption: "ASH #707 merged into main on October 5, 2026.",
      maturity: "Requires the optional symbol parsers and a supported language. Missing parsers, invalid syntax, unresolved symbols, and paths outside the scan root leave findings visible. The linked review records focused parser and scan tests.",
      sourceIds: ["ashPr707"],
      observedAt: "2026-10-11",
      publicOnly: true,
    },
    {
      id: "ash-output-contract",
      outcome: "Changes to reports, command output, and agent responses become visible decisions in review.",
      contribution: "Implemented",
      state: "Merged",
      availability: "Available on the upstream main branch.",
      adoption: "ASH #678, #680, and #689 merged into main on September 30, 2026; #717 followed on October 6.",
      maturity: "The merged foundation derives CLI, MCP, and reporter references from registered implementations, with schema and freshness checks that reject drift. Operational caveats remain hand-authored. Checked output examples require an explanatory commit trailer when expected content changes; automated checks cannot silently regenerate them. Output-contract coverage excludes container and Nix exit paths and samples live progress at its final frame.",
      sourceIds: ["ashPr717", "ashPr678", "ashPr680", "ashPr689"],
      observedAt: "2026-10-11",
      publicOnly: true,
    },
    {
      id: "ash-scanner-isolation",
      outcome: "Security scanners can run with bounded working areas and explicitly permitted resources.",
      contribution: "Implemented",
      state: "Merged",
      availability: "Available on the upstream main branch.",
      adoption: "ASH #757, #786, and #793 merged into main on October 8 and 9, 2026.",
      maturity: "Isolation is opt-in and defaults off, with no native Windows backend. Linux filtering supports x86-64 and ARM64; backend protections differ. Network-enabled scanners retain host TCP and UDP access. macOS uses deprecated sandbox-exec and does not reap child processes. Recorded comparison tests cover fixture behavior, including offline missing-tool states, not universal equivalence or a published release.",
      sourceIds: ["ashPr757", "ashPr786", "ashPr793"],
      observedAt: "2026-10-11",
      publicOnly: true,
    },
    {
      id: "ash-operator-policy",
      outcome: "Project inputs and agent requests remain separate from the operator's authority to grant access.",
      contribution: "Implemented",
      state: "Merged",
      availability: "Available on the upstream main branch.",
      adoption: "ASH #784 and #795 merged into main on October 9, 2026.",
      maturity: "Controls cover specified configuration, plugin, tool, and input-reading paths. Independently walking scanners retain their own link behavior; some refused inputs are recorded as skipped rather than failures. Uploaded untrusted configuration is refused in execution modes where its policy cannot apply. Different-checkout handling belongs to separate work in #792.",
      sourceIds: ["ashPr784", "ashPr795"],
      observedAt: "2026-10-11",
      publicOnly: true,
    },
    {
      id: "ash-task-led-documentation",
      outcome: "Task-led guides connect generated references, checked examples, and version-specific instructions.",
      contribution: "Implemented",
      state: "Released",
      availability: "Task-led guides and generated references are available in ASH v3.8.0.",
      adoption: "The documentation rewrite reached main through ASH #727. ASH #804 records the earlier proposal.",
      maturity: "The current release includes the rewritten guides. Follow-up work on main derives the tutorial and its runnable tests from shared steps and generates the scanner reference independently of locally installed scanners. Those follow-ups came after v3.8.0.",
      sourceIds: ["ashPr804", "ashPr727", "ashRelease380", "ashPr969", "ashPr970"],
      observedAt: "2026-11-21",
      publicOnly: true,
    },
    {
      id: "ash-faster-feedback",
      outcome: "Developers get security feedback closer to the commit without asking a hook to scan unchanged files.",
      contribution: "Implemented",
      state: "Merged",
      availability: "Available on main after ASH v3.8.0.",
      adoption: "ASH #935 added staged-file mode, #936 deferred heavy startup, and #951 skips setup only where no staged file applies.",
      maturity: "The #936 review measured a same-host median of 1.428 to 0.192 seconds for the version command, not end-to-end scanning. The commit hook retains explicit reporting overrides. CI changes in #965 use measured module durations to balance test jobs without dropping tests; the review reports a replay, not a new CI wall-clock result.",
      sourceIds: ["ashPr935", "ashPr936", "ashPr951", "ashPr965"],
      observedAt: "2026-11-21",
      publicOnly: true,
    },
  ],
  stages: [
    {
      name: "Pressure",
      index: "01",
      title: "Security work now spans the whole workspace.",
      body:
        "ASH already provided a strong foundation for source, dependency, and infrastructure scanning. The next step was to coordinate multiple projects and agent-triggered workflows without losing ownership, policy context, or confidence in the result.",
      sourceIds: ["ashRepository", "ashDocumentation"],
      claimIds: ["ash-workspace-release"],
    },
    {
      name: "Constraint",
      index: "02",
      title: "Workspace scale still needs exact boundaries.",
      body:
        "Workspace support had to preserve project identity, confine agent-selected paths to operator-approved roots, remain portable across operating systems, and distinguish scanner failure from a completed check with no findings.",
      points: [
        "Keep each project execution isolated while retaining workspace policy.",
        "Resolve paths canonically and reject symlink escapes.",
        "Make scanner supply reproducible without requiring a custom container image.",
        "Report incomplete execution as an error, not an empty success.",
      ],
      sourceIds: [
        "ashPr456",
        "ashPr460",
        "ashPr462",
        "ashPr472",
        "ashPr477",
        "ashPr508",
        "ashPr514",
      ],
      claimIds: ["ash-workspace-release", "ash-distributed-execution"],
    },
    {
      name: "Decision",
      index: "03",
      title: "Model the workspace before any tool runs.",
      body:
        "The architecture resolves workspace definitions before execution, gives each project a scoped run, and aggregates typed results afterward. Agent integrations use shared input with explicit format-specific mappings and checks. The article shows where those checks differ.",
      sourceIds: ["ashPr460", "ashPr462", "ashPr331", "ashPr477"],
      claimIds: ["ash-workspace-release", "ash-agent-integrations"],
    },
    {
      name: "Implementation",
      index: "04",
      title: "One control plane connects planning, execution, and results.",
      body:
        "The implementation connects workspace planning, per-project execution, agent tooling, and reproducible scanner supply. Shared configuration keeps policy reusable, code-aware exceptions preserve intent, and reviewed output examples make interface changes explicit.",
      points: [
        "Plan validated workspaces and retain project identity through aggregate reports.",
        "Generate tool-specific integrations from shared input; the original transpiler change targeted fifteen agent platforms.",
        "Let agents resolve and scan local workspaces while preserving project-level progress and result identity.",
        "Confine MCP targets to configured roots with session-aware isolation.",
        "Define pinned scanner environments for Linux and macOS on x86-64 and ARM. The recorded Linux run had nine of ten scanners participate; that run does not establish all four platforms.",
        "Apply nested ignore rules to the correct subtree and stabilize finding paths across Windows drives.",
        "Split scanners across AgentCore, ECS Fargate, Lambda, or CodePipeline targets and combine their results.",
        "Show skipped projects without counting them as vulnerabilities, and match accepted risks to the exact package version and installation path.",
        "Write results atomically and distinguish usable results from incomplete writes or a still-running scanner.",
        "Scan hand-authored dependency declarations for secrets, and restrict which environment values project configuration can read into reports.",
        "Carry configuration aliases and overrides into configured plugins, share local baselines, and derive command templates from their parameters.",
        "Keep approved exceptions attached to named code, and require an explanation when expected reports or agent responses change.",
        "Bound scanner access on Linux and macOS while keeping operator policy separate from project inputs.",
        "Preserve package versions and advisory meaning across npm, Yarn, and pnpm, and distinguish execution failures from completed checks.",
        "Verify selected tool downloads and reusable binaries, keeping installed versions aligned with source and license records.",
        "Generate CLI, reporter, and agent references from code, and check the steps readers follow in the tutorial.",
        "Defer work that a command does not need and scope commit checks to staged changes.",
      ],
      sourceIds: [
        "ashPr456",
        "ashPr460",
        "ashPr462",
        "ashPr465",
        "ashPr472",
        "ashPr478",
        "ashPr331",
        "ashPr477",
        "ashPr493",
        "ashPr534",
        "ashPr508",
        "ashPr501",
        "ashPr502",
        "ashPr494",
        "ashPr661",
        "ashPr665",
        "ashPr687",
        "ashPr690",
        "ashPr699",
        "ashPr673",
        "ashPr640", "ashPr696", "ashPr707", "ashPr710", "ashPr712", "ashPr717",
        "ashPr757", "ashPr784", "ashPr786", "ashPr793", "ashPr795", "ashPr804",
        "ashRelease380", "ashPr727", "ashPr935", "ashPr936", "ashPr951", "ashPr965", "ashPr969", "ashPr970",
        "ashPr737", "ashPr759", "ashPr765", "ashPr767", "ashPr740", "ashPr763", "ashPr766", "ashPr777",
        "ashPr669", "ashPr670", "ashPr678", "ashPr680", "ashPr689", "ashPr691",
      ],
      claimIds: [
        "ash-workspace-release",
        "ash-agent-integrations",
        "ash-distributed-execution",
        "ash-workspace-agent-tools",
        "ash-result-integrity",
        "ash-scoped-agent-access",
        "ash-repeatable-environments",
        "ash-completeness-implementation", "ash-shared-policy", "ash-code-aware-exceptions", "ash-output-contract",
        "ash-scanner-isolation", "ash-operator-policy", "ash-task-led-documentation", "ash-faster-feedback",
      ],
    },
    {
      name: "State",
      index: "05",
      title: "From coordinating scans to making their results dependable.",
      body:
        "ASH v3.7.0 introduced governed multi-project workspaces. Version 3.8.0 makes scanner coverage and data freshness visible in the result and adds task-led guides. Following that release, work on main made small commands start with less work, narrowed commit checks to the files being changed, and put the tutorial steps under test.",
      sourceIds: [
        "ashRelease370",
        "ashPr456",
        "ashPr460",
        "ashPr462",
        "ashPr465",
        "ashPr472",
        "ashPr478",
        "ashPr331",
        "ashPr477",
        "ashPr493",
        "ashPr534",
        "ashPr501",
        "ashPr502",
        "ashPr508",
        "ashPr515",
        "ashPr494",
        "ashPr514",
        "ashPr661",
        "ashPr665",
        "ashPr687",
        "ashPr692",
        "ashPr693",
        "ashPr640", "ashPr696", "ashPr707", "ashPr710", "ashPr712", "ashPr717",
        "ashPr757", "ashPr784", "ashPr786", "ashPr793", "ashPr795", "ashPr804",
        "ashRelease380", "ashPr727", "ashPr935", "ashPr936", "ashPr951", "ashPr965", "ashPr969", "ashPr970",
        "ashPr737", "ashPr759", "ashPr765", "ashPr767", "ashPr740", "ashPr763", "ashPr766", "ashPr777",
        "ashPr669", "ashPr670", "ashPr678", "ashPr680", "ashPr689", "ashPr691",
      ],
      claimIds: [
        "ash-workspace-release",
        "ash-agent-integrations",
        "ash-distributed-execution",
        "ash-workspace-agent-tools",
        "ash-result-integrity",
        "ash-scoped-agent-access",
        "ash-repeatable-environments",
        "ash-completeness-implementation", "ash-shared-policy", "ash-code-aware-exceptions", "ash-output-contract",
        "ash-scanner-isolation", "ash-operator-policy", "ash-task-led-documentation", "ash-faster-feedback",
      ],
    },
    {
      name: "Proof",
      index: "06",
      title: "Follow the system from release to source.",
      body:
        "The releases show where workspace orchestration and scan coverage checks can be used today. Follow the linked reviews to see how startup was measured, how the hook avoids unnecessary setup, and how the tutorial now checks its own steps.",
      sourceIds: [
        "ashRelease370",
        "ashPr456",
        "ashPr460",
        "ashPr462",
        "ashPr465",
        "ashPr472",
        "ashPr478",
        "ashPr331",
        "ashPr477",
        "ashPr493",
        "ashPr534",
        "ashPr501",
        "ashPr502",
        "ashPr508",
        "ashPr494",
        "ashPr514",
        "ashRepository",
        "ashDocumentation",
        "ashPr661",
        "ashPr665",
        "ashPr673",
        "ashPr687",
        "ashPr690",
        "ashPr692",
        "ashPr693",
        "ashPr699",
        "ashPr640", "ashPr696", "ashPr707", "ashPr710", "ashPr712", "ashPr717",
        "ashPr757", "ashPr784", "ashPr786", "ashPr793", "ashPr795", "ashPr804",
        "ashRelease380", "ashPr727", "ashPr935", "ashPr936", "ashPr951", "ashPr965", "ashPr969", "ashPr970",
        "ashPr737", "ashPr759", "ashPr765", "ashPr767", "ashPr740", "ashPr763", "ashPr766", "ashPr777",
        "ashPr669", "ashPr670", "ashPr678", "ashPr680", "ashPr689", "ashPr691",
      ],
      claimIds: [
        "ash-workspace-release",
        "ash-agent-integrations",
        "ash-distributed-execution",
        "ash-workspace-agent-tools",
        "ash-result-integrity",
        "ash-scoped-agent-access",
        "ash-repeatable-environments",
        "ash-completeness-implementation", "ash-shared-policy", "ash-code-aware-exceptions", "ash-output-contract",
        "ash-scanner-isolation", "ash-operator-policy", "ash-task-led-documentation", "ash-faster-feedback",
      ],
    },
  ],
} as const satisfies CaseStudy;

export const cloudFormationGuardCaseStudy = {
  id: "cloudformation-guard",
  family: "security",
  eyebrow: "Policy decisions teams can trust",
  title: "CloudFormation Guard",
  repository: "aws-cloudformation/cloudformation-guard",
  repositorySourceId: "guardRepository",
  period: "Public contribution activity · 2026",
  cardHeadline: "Policy results that preserve intent.",
  plainResult:
    "The verdict correction makes the tested policy failures visible through evaluation and reporting, with regressions that identify which rule failed and why.",
  audience:
    "Cloud platform and security teams that rely on policy checks to make safe infrastructure decisions.",
  proofState:
    "Guard 3.2.1 corrected verdict reporting. Guard 3.2.2 preserves surrounding text during replacements and pairs rules with their intended tests.",
  operatingResult:
    "I corrected cases where Guard could hide a rejection between evaluating a rule and reporting the result. That fix shipped in Guard 3.2.1.",
  responsibility:
    "I traced policy errors across evaluation and reporting, corrected the semantics, and added regression coverage for the full verdict path.",
  contributionSummary: "Policy evaluation and reporting corrections, with regression tests across the full result path.",
  summary:
    "A correctness program for the full path between a policy author’s intent and the verdict an operator receives.",
  claims: [
    {
      id: "guard-verdict-release",
      outcome: "A verdict-integrity correction is available in CloudFormation Guard 3.2.1.",
      contribution: "Implemented",
      state: "Released",
      availability: "Available in the linked upstream release.",
      adoption: "Merged upstream in Guard #717 and included in 3.2.1.",
      maturity: "Release-backed regression coverage for evaluator and reporter defects.",
      sourceIds: ["guardPr717", "guardRelease321"],
      observedAt: "2026-09-03",
      publicOnly: true,
    },
    {
      id: "guard-semantic-audit",
      outcome: "Policy authors can try more consistent range membership and numeric comparisons in the linked implementations.",
      contribution: "Implemented",
      state: "Open",
      availability: "Available in linked public pull-request branches.",
      adoption:
        "Guard #747 and #748 carry focused implementations. The earlier reviews #720 and #727 include reversals of individual changes; the review histories do not establish what shipped. Rules Registry #287 covers assembled rule packs.",
      maturity: "Executable implementations with targeted fixtures and regression tests.",
      sourceIds: ["guardPr747", "guardPr748", "guardPr720", "guardPr727", "guardRulesPr287"],
      observedAt: "2026-11-21",
      publicOnly: true,
    },
    {
      id: "guard-replacement-test-matching",
      outcome: "Pattern replacements keep the surrounding text, and tests run against the intended rule file even when filenames share a prefix.",
      contribution: "Implemented",
      state: "Released",
      availability: "Available in CloudFormation Guard 3.2.2.",
      adoption: "Guard #749 and #750 are credited in the 3.2.2 release notes.",
      maturity: "Focused regression tests cover replacement boundaries and the most specific matching rule filename.",
      sourceIds: ["guardRelease322", "guardPr749", "guardPr750"],
      observedAt: "2026-11-21",
      publicOnly: true,
    },
  ],
  stages: [
    {
      name: "Pressure",
      index: "01",
      title: "A policy verdict must carry its meaning end to end.",
      body:
        "Infrastructure policy depends on more than avoiding a crash. A rule can report compliance for input it should reject, a negative test can pass for the wrong reason, or a published pack can differ from the source checked in isolation. Operators need the verdict to preserve the policy author’s intent.",
      sourceIds: ["guardRepository", "guardPr717"],
      claimIds: ["guard-verdict-release"],
    },
    {
      name: "Constraint",
      index: "02",
      title: "Correctness crosses every evaluator boundary.",
      body:
        "Parser boundaries, empty collections, missing values, filters, captures, coercion, negation, reporting, test harnesses, and assembled rule packs all influence the final result. A superficial fix at the last symptom would leave neighboring false-confidence paths intact and make future regressions harder to localize.",
      points: [
        "Distinguish missing data from true, false, and error outcomes.",
        "Preserve the rule path and diagnostic that produced a negative result.",
        "Test the assembled pack that users consume, not only isolated source files.",
      ],
      sourceIds: ["guardPr717", "guardPr720", "guardPr727", "guardRulesPr287"],
    },
    {
      name: "Decision",
      index: "03",
      title: "Trace meaning, not just the process exit.",
      body:
        "The work treats correctness as a pipeline contract. Each change identifies the first semantic divergence, repairs it at the responsible layer, and then asserts both the outcome and the explanatory path. Negative tests must demonstrate that the intended rule failed, rather than accepting any nonzero process exit as proof.",
      sourceIds: ["guardPr717", "guardPr720", "guardPr727"],
      claimIds: ["guard-verdict-release", "guard-semantic-audit"],
    },
    {
      name: "Implementation",
      index: "04",
      title: "Strengthen the full verdict path.",
      body:
        "Guard #717 corrected evaluator and reporter defects and shipped in 3.2.1. Two separate reviews explored how to handle empty comparisons (#720) and how to report query results (#727). Each review includes commits that reverse an individual edit. For released behavior, follow the release notes.",
      points: [
        "Repair wrong-pass and missing-diagnostic behavior at the root semantic layer.",
        "Inspect the proposed fourth outcome for empty and absent comparisons in the #720 review history.",
        "Exercise published rule packs after assembly to catch duplicate declarations.",
        "Treat ranges inside lists as range membership and keep non-finite number comparisons consistent.",
        "Preserve unmatched text during replacements and pair each test with the most specific policy filename.",
      ],
      sourceIds: ["guardPr717", "guardPr720", "guardPr727", "guardPr747", "guardPr748", "guardPr749", "guardPr750", "guardRulesPr287"],
    },
    {
      name: "State",
      index: "05",
      title: "The work spans a released fix and a broader integrity path.",
      body:
        "Guard 3.2.1 includes the evaluator and reporter correction. Guard 3.2.2 makes two everyday tasks more predictable: replacing part of a string and pairing a policy file with its tests. The linked public implementations also explore range and numeric behavior.",
      sourceIds: ["guardRelease321", "guardRelease322", "guardPr717", "guardPr749", "guardPr750", "guardPr747", "guardPr748"],
      claimIds: ["guard-verdict-release", "guard-replacement-test-matching", "guard-semantic-audit"],
    },
    {
      name: "Proof",
      index: "06",
      title: "Trace the verdict through code, fixtures, and release notes.",
      body:
        "The release notes credit the individual changes. The linked reviews and regression tests show how a rule’s meaning is preserved, from input to verdict.",
      sourceIds: ["guardRelease321", "guardRelease322", "guardPr717", "guardPr749", "guardPr750", "guardPr747", "guardPr748", "guardRulesPr287"],
      claimIds: ["guard-verdict-release", "guard-replacement-test-matching", "guard-semantic-audit"],
    },
  ],
} as const satisfies CaseStudy;

export const nixWindowsCaseStudy = {
  id: "nix-windows",
  family: "durability",
  eyebrow: "Reproducible builds on Windows",
  title: "Nix on Windows",
  repository: "awsmadi/nix",
  repositorySourceId: "nixFork",
  period: "Public contribution activity · 2026",
  cardHeadline: "Windows support in testable steps.",
  plainResult:
    "A team can advance Windows support in independent, testable steps instead of betting the entire port on one large change.",
  audience:
    "Infrastructure and developer-platform teams bringing reproducible builds across operating-system boundaries.",
  proofState:
    "The Windows builder foundation and portable process-handle inheritance are integrated upstream. The wider runtime is available in the linked public fork and branches.",
  operatingResult:
    "The upstream foundation can execute a minimal Windows builder and cross-build the complete project. Public implementations extend that path through recursive builds, lossless filenames, network paths, and explicit process boundaries.",
  responsibility:
    "I built and validated the Windows execution path in independently testable stages, from the first builder through project-wide cross-builds and recursive operation.",
  contributionSummary: "A Windows execution path built in testable stages, with shared process-handle behavior now integrated upstream.",
  summary:
    "A staged path for bringing reproducible Nix builds to Windows while keeping each layer independently testable.",
  claims: [
    {
      id: "nix-builder-merged",
      outcome: "A minimal Windows derivation builder and whole-project cross-build coverage are available upstream.",
      contribution: "Implemented",
      state: "Merged",
      availability: "Available in the upstream Nix project.",
      adoption: "Merged upstream in Nix #16347 and #16368.",
      maturity: "Build-path implementation backed by project-wide cross-build coverage.",
      sourceIds: ["nixPr16347", "nixPr16368"],
      observedAt: "2026-09-03",
      publicOnly: true,
    },
    {
      id: "nix-runtime-open",
      outcome: "The Windows runtime extends through libstore assurance, content-addressed outputs, and recursive Nix.",
      contribution: "Implemented",
      state: "Open",
      availability: "Available in the public fork and linked pull-request branches.",
      adoption:
        "Implemented in Nix #16411 and #16414 and available from the linked public fork.",
      maturity: "Validated through a separate Windows checking path.",
      sourceIds: ["nixPr16411", "nixPr16414", "nixValidationPr1", "nixFork", "nixRecursiveImplementation"],
      observedAt: "2026-09-03",
      publicOnly: true,
    },
    {
      id: "nix-portable-inheritance",
      outcome: "Unix and Windows callers share an explicit contract for which process handles a child inherits.",
      contribution: "Implemented",
      state: "Merged",
      availability: "Available in the upstream Nix project.",
      adoption: "Merged upstream in Nix #16449 on September 20, 2026.",
      maturity: "Portable closeOnExec handling with platform-specific implementations behind a common interface.",
      sourceIds: ["nixPr16449"],
      observedAt: "2026-10-01",
      publicOnly: true,
    },
    {
      id: "nix-portable-boundaries",
      outcome: "Windows filenames survive conversion intact, and recursive build connections have coordinated shutdown.",
      contribution: "Implemented",
      state: "Open",
      availability: "Available in the linked public implementation branches.",
      adoption: "Implemented in Nix #16451 and the linked public revisions; #16453 defines the network-isolation settings contract.",
      maturity: "Focused path and process tests. Network-isolation settings reject unsupported backends; they do not implement a Windows sandbox.",
      sourceIds: ["nixPr16451", "nixPr16453", "nixShutdownCommit", "nixSocketCommit"],
      observedAt: "2026-09-19",
      publicOnly: true,
    },
  ],
  stages: [
    {
      name: "Pressure",
      index: "01",
      title: "A new platform exposes every hidden assumption.",
      body:
        "Nix’s model depends on stable store paths, isolated builders, deterministic references, and explicit process boundaries. Bringing those semantics across the Windows portability boundary means more than making the code compile. The useful result is a build path whose outputs and failure modes remain understandable under a different process, filesystem, and toolchain model.",
      sourceIds: ["nixRepository", "nixPr16347"],
      claimIds: ["nix-builder-merged"],
    },
    {
      name: "Constraint",
      index: "02",
      title: "Windows support must preserve Nix semantics.",
      body:
        "The Windows implementation sits inside a large, portable C++ system. Process creation, handle inheritance, path behavior, executable discovery, daemon communication, store semantics, content-addressed outputs, and cross-compilation all meet at boundaries already relied on by other platforms. Each step needs a narrow seam and a result that can be checked independently.",
      points: [
        "Keep platform hooks narrow and preserve common builder logic.",
        "Cross-build every Windows component so unvisited code cannot silently drift.",
        "Validate produced results separately from the build that created them.",
      ],
      sourceIds: ["nixPr16347", "nixPr16368", "nixValidationPr1"],
    },
    {
      name: "Decision",
      index: "03",
      title: "Advance through narrow portability seams.",
      body:
        "The implementation separates a minimal derivation builder, project-wide cross-build coverage, libstore and output semantics, and recursive operation. Each layer can move independently without making the complete capability wait on one large integration step. A separate public validation project checks build results instead of allowing the implementation to grade its own output.",
      sourceIds: ["nixPr16347", "nixPr16368", "nixPr16411", "nixPr16414", "nixValidationPr1"],
      claimIds: ["nix-builder-merged", "nix-runtime-open"],
    },
    {
      name: "Implementation",
      index: "04",
      title: "Extend the path from derivation execution to recursive Nix.",
      body:
        "The Windows path adds a minimal derivation builder and brings every project component into the cross-build graph. It turns libstore tests into a meaningful gate, enables content-addressed and fixed-output derivations, restores evaluator startup in the validation environment, and lifts recursive Nix into the shared builder with focused platform hooks.",
      points: [
        "Execute derivations through the shared builder contract.",
        "Bring complete Windows components into the cross-build graph.",
        "Exercise libstore and recursive operation with independent output checks.",
        "Preserve Windows filenames and network-share roots without losing characters during conversion.",
        "Make process-handle inheritance portable and reject network-isolation options that have no implemented backend.",
        "Coordinate recursive-build shutdown across listening sockets, connected clients, and worker threads.",
      ],
      sourceIds: ["nixPr16347", "nixPr16368", "nixPr16411", "nixPr16414", "nixPr16449", "nixPr16451", "nixPr16453", "nixShutdownCommit", "nixSocketCommit", "nixValidationPr1"],
      claimIds: ["nix-builder-merged", "nix-runtime-open", "nix-portable-boundaries", "nix-portable-inheritance"],
    },
    {
      name: "State",
      index: "05",
      title: "Windows now has an upstream foundation and a usable wider runtime.",
      body:
        "The Windows derivation builder, complete cross-build coverage, and portable process-handle inheritance are integrated upstream. Public branches extend that foundation with libstore checks, richer output semantics, recursive operation, and lossless filenames. An independent validation harness checks the resulting build path.",
      sourceIds: ["nixPr16347", "nixPr16368", "nixPr16411", "nixPr16414", "nixPr16449", "nixPr16451", "nixFork", "nixRecursiveImplementation"],
      claimIds: ["nix-builder-merged", "nix-runtime-open", "nix-portable-boundaries", "nix-portable-inheritance"],
    },
    {
      name: "Proof",
      index: "06",
      title: "Inspect the builder, runtime, and independent result checks.",
      body:
        "The linked pull requests connect each Windows capability to its implementation and tests. The Windows libstore and recursive-operation links lead to their specific implementations. Nix's upstream foundation and the independent validation harness are linked separately.",
      sourceIds: ["nixRepository", "nixPr16347", "nixPr16368", "nixPr16411", "nixPr16414", "nixPr16449", "nixPr16451", "nixShutdownCommit", "nixSocketCommit", "nixValidationPr1", "nixFork", "nixRecursiveImplementation"],
      claimIds: ["nix-builder-merged", "nix-runtime-open", "nix-portable-boundaries", "nix-portable-inheritance"],
    },
  ],
} as const satisfies CaseStudy;

export const agentSystemsCaseStudy = {
  id: "agent-systems",
  family: "agents",
  eyebrow: "Agent teamwork with durable memory",
  title: "BASE, CARL, PAUL, and SEED",
  repository: "BASE public fork",
  repositorySourceId: "baseRepository",
  period: "Public contribution activity · 2026",
  cardHeadline: "Agent teams that carry context forward.",
  plainResult:
    "I added automatic configuration at plugin startup in my CARL fork and portable native-plugin support in my PAUL fork.",
  audience:
    "Engineering organizations building durable workflows around coding agents and coordinated agent teams.",
  proofState:
    "Session setup and portability changes are implemented in the linked public forks. BASE state synchronization remains an open draft contribution, with its fixtures available for review.",
  operatingResult:
    "In my CARL fork, I made plugin sessions start with the configuration their hooks need.",
  responsibility:
    "I implemented session setup in CARL and native-plugin support in PAUL. These changes are in my public forks. My aim across these projects is for the next person or agent to recover the work and understand why a decision was made.",
  contributionSummary: "Configuration at CARL session startup and native-plugin support in PAUL, implemented in my public forks.",
  summary:
    "A portable operating layer that helps agent teams remember decisions, coordinate work, and improve their own methods.",
  claims: [
    {
      id: "agent-portability-merged",
      outcome: "Session seeding, schema compatibility, and portable integrations connect the CARL, PAUL, and SEED public lineages.",
      contribution: "Implemented",
      state: "Merged",
      availability: "Available in the linked mh0pe public forks.",
      adoption: "Integrated in the CARL, PAUL, and SEED public fork lineages.",
      maturity: "Integrated deltas with schema and plugin compatibility checks.",
      sourceIds: ["carlPr2", "carlPr3", "paulPr1", "seedPr1"],
      observedAt: "2026-09-03",
      publicOnly: true,
    },
    {
      id: "agent-state-hardening-open",
      outcome: "BASE adds recoverable state and integration hardening to the same operating model.",
      contribution: "Implemented",
      state: "Open",
      availability: "Available from the linked public pull-request branch.",
      adoption: "Implemented in BASE #2 and available from the mh0pe public fork.",
      maturity: "Open draft implementation with state and integration fixtures; the proposal is not merged.",
      sourceIds: ["basePr2", "baseRepository"],
      observedAt: "2026-09-03",
      publicOnly: true,
    },
  ],
  stages: [
    {
      name: "Pressure",
      index: "01",
      title: "Parallel agents need an operating model.",
      body:
        "Subagents and agent teams can parallelize investigation and implementation, but the organization still needs to know which decisions matter, which work is owned, what evidence survived, and what should improve the next run. Without a durable operating model, useful context remains trapped in transcripts and teams repeat the same coordination failures.",
      sourceIds: ["baseRepository", "carlRepository", "paulRepository", "seedRepository"],
      claimIds: ["agent-portability-merged", "agent-state-hardening-open"],
    },
    {
      name: "Constraint",
      index: "02",
      title: "Useful memory must stay selective and reversible.",
      body:
        "An agent operating system cannot treat every observation as permanent policy. It needs explicit ownership, human review, typed state, and a way to recall only the decisions relevant to the current task. It must also cross CLI, plugin, package-runner, and skills-directory boundaries without depending on one vendor’s runtime conventions.",
      points: [
        "Separate observed experience from approved operating policy.",
        "Persist enough state to resume safely without replaying an entire transcript.",
        "Keep planning and handoff contracts legible across different agent tools.",
      ],
      sourceIds: ["basePr2", "carlPr2", "paulPr1", "seedPr1"],
    },
    {
      name: "Decision",
      index: "03",
      title: "Give memory, policy, planning, and delivery separate contracts.",
      body:
        "I want the reason for a decision to travel with the work, without turning every observation into a rule. The projects have different jobs: BASE handles session memory and reviewed learning. CARL recalls relevant decisions. PAUL manages planning and subagent policy. SEED carries the resulting handoff into delivery.",
      sourceIds: ["carlDecisions", "baseRepository", "carlRepository", "paulRepository", "seedRepository"],
      claimIds: ["agent-portability-merged", "agent-state-hardening-open"],
    },
    {
      name: "Implementation",
      index: "04",
      title: "Turn the operating model into portable software.",
      body:
        "The public changes seed runtime state when plugin sessions start, keep schemas compatible with older resolvers, adopt native-plugin and skills-directory capabilities, and expose package-runner integration where a workflow needs it. The BASE work adds synchronized TOML state and CARL hygiene so a recovered session can reconnect decisions and execution safely. The GitHub plugin adds a template preflight that resolves each project's active contribution rules and fork targets before creating an issue or pull request.",
      points: [
        "Seed recoverable state at the integration boundary.",
        "Validate schemas across real resolver behavior.",
        "Package planning and delivery contracts for multiple coding CLIs.",
        "Preserve project templates and exact base and head semantics when creating issues and pull requests.",
      ],
      sourceIds: ["basePr2", "carlPr2", "carlPr3", "paulPr1", "seedPr1", "pluginsCommit4dd70c4", "pluginsFork"],
    },
    {
      name: "State",
      index: "05",
      title: "The system spans recoverable state and cross-tool integration.",
      body:
        "CARL's startup configuration and the PAUL and SEED portability changes live in the linked public forks. The BASE proposal adds synchronized state and hygiene controls on an open draft branch. Its fixtures show the intended state transitions; its review status remains separate from the merged fork changes.",
      sourceIds: ["basePr2", "carlPr2", "carlPr3", "paulPr1", "seedPr1"],
      claimIds: ["agent-portability-merged", "agent-state-hardening-open"],
    },
    {
      name: "Proof",
      index: "06",
      title: "Trace each capability through its public lineage.",
      body:
        "The pull requests show each focused change and its technical discussion. The GitHub plugin commit shows how project templates and fork targets are preserved at creation time. Project links reconnect those changes to the larger agent-system lineage and the capabilities teams can use today.",
      sourceIds: ["basePr2", "carlPr2", "carlPr3", "paulPr1", "seedPr1", "pluginsCommit4dd70c4", "baseRepository", "carlRepository", "paulRepository", "seedRepository", "pluginsFork"],
      claimIds: ["agent-portability-merged", "agent-state-hardening-open"],
    },
  ],
} as const satisfies CaseStudy;

export const caseStudies = [
  automatedSecurityHelperFlagship,
  cloudFormationGuardCaseStudy,
  nixWindowsCaseStudy,
  agentSystemsCaseStudy,
] as const satisfies readonly CaseStudy[];

export interface ArchitectureDecision {
  readonly id:
    | "guard-fail-closed"
    | "generate-agent-integrations"
    | "reviewable-svg-stack";
  readonly number: string;
  readonly family: SystemFamily;
  readonly question: string;
  readonly decision: string;
  readonly consequence: string;
  readonly tradeoff: string;
  readonly reading: { readonly href: `/work/${string}/` | `/blog/${string}/`; readonly label: string };
  readonly sourceIds: readonly PublicSourceId[];
  readonly statusIds: readonly PortfolioStatusId[];
}

export type ThreeArchitectureDecisions = readonly [
  ArchitectureDecision,
  ArchitectureDecision,
  ArchitectureDecision,
];

export const architectureDecisions = [
  {
    id: "guard-fail-closed",
    number: "01",
    family: "security",
    question:
      "How do you prove that a policy test failed for the intended rule, rather than for an unrelated error?",
    decision:
      "Trace evaluator, scope, coercion, negation, and reporter semantics, then assert the rule path and diagnostic rather than accepting any nonzero exit.",
    consequence:
      "The verdict-integrity correction merged upstream and shipped in CloudFormation Guard 3.2.1.",
    tradeoff:
      "The broader semantic audit and more exact fixtures cost more than a superficial regression test, but they protect the meaning of the policy result.",
    reading: { href: "/work/cloudformation-guard/", label: "Read about Madison’s role in the Guard fix" },
    sourceIds: ["guardPr717", "guardRelease321"],
    statusIds: [
      "available-upstream-release",
      "released-upstream",
      "validated-implementation",
    ],
  },
  {
    id: "generate-agent-integrations",
    number: "02",
    family: "agents",
    question:
      "How can fifteen agent integrations stay aligned without maintaining fifteen independent copies?",
    decision:
      "Keep shared guidance and MCP input in one place, then map them into each platform's format. Check generated-file drift separately from output schemas and native-tool validation.",
    consequence:
      "The original change merged into ASH with integrations for fifteen agent platforms. The worked example shows Claude preserving command and arguments while OpenCode combines them into a command array.",
    tradeoff:
      "Each backend must state which fields it maps, drops, or fixes to a value. A reproducible generated file still needs the receiving tool's validation, and a missing native CLI can leave that check unperformed.",
    reading: { href: "/blog/one-definition-many-agent-tools/", label: "Trace one MCP input through two outputs and their validation" },
    sourceIds: ["ashPr331"],
    statusIds: [
      "available-upstream",
      "merged-upstream",
      "validated-implementation",
    ],
  },
  {
    id: "reviewable-svg-stack",
    number: "03",
    family: "browser",
    question:
      "How can a broad SVG DOM proposal become reviewable within a fast-moving browser architecture?",
    decision:
      "Rebuild the feature as seven dependency-ordered layers, with each pull request establishing the interface needed by the next.",
    consequence:
      "Lightpanda merged the complete stack from prototype inheritance through deterministic text metrics.",
    tradeoff:
      "The layered path requires more integration sequencing, but each capability is independently testable, reviewable, and reusable.",
    reading: { href: "/blog/typed-svg-dom/", label: "See how the SVG work was divided into seven changes" },
    sourceIds: [
      "lightpandaPr2157",
      "lightpandaPr3012",
      "lightpandaPr3034",
      "lightpandaPr3030",
      "lightpandaPr3033",
      "lightpandaPr3031",
      "lightpandaPr3029",
      "lightpandaPr3032",
      "lightpandaCompleteBranch",
    ],
    statusIds: [
      "available-upstream",
      "merged-upstream",
      "validated-implementation",
    ],
  },
] as const satisfies ThreeArchitectureDecisions;

export interface CapabilityIndexRow {
  readonly id:
    | "cloudformation-guard"
    | "nix-windows"
    | "agent-operating-systems"
    | "github-template-preflight"
    | "rules-js-pnp"
    | "lightpanda-svg"
    | "aws-labs-mcp"
    | "aws-cloud-runtime"
    | "rig-bedrock";
  readonly family: SystemFamily;
  readonly system: string;
  readonly contribution: string;
  readonly capability: string;
  readonly availability: string;
  readonly adoption: string;
  readonly statusIds: readonly PortfolioStatusId[];
  readonly sourceIds: readonly PublicSourceId[];
}

export const capabilityIndexRows = [
  {
    id: "cloudformation-guard",
    family: "security",
    system: "CloudFormation Guard and Guard Rules Registry",
    contribution:
      "Policy verdicts, range comparisons, text transformations, and exact test-to-rule matching, backed by focused regression tests.",
    capability:
      "Policy checks that keep an author's intended result intact through evaluation, reporting, tests, and published rules.",
    availability:
      "Guard 3.2.1 includes the verdict correction. Public implementations extend that path through evaluator semantics, query integrity, diagnostics, and assembled rule packs.",
    adoption:
      "The released correction and the broader public integrity work together cover evaluation, diagnostics, and assembled rule packs.",
    statusIds: [
      "available-upstream-release",
      "available-public-fork",
      "released-upstream",
      "upstream-review-active",
      "validated-implementation",
    ],
    sourceIds: [
      "guardRelease321",
      "guardPr717",
      "guardPr720",
      "guardPr727",
      "guardPr747",
      "guardPr748",
      "guardPr749",
      "guardPr750",
      "guardRulesPr287",
      "guardFork",
    ],
  },
  {
    id: "nix-windows",
    family: "durability",
    system: "Nix on Windows",
    contribution:
      "Windows build execution, recursive operation, lossless filename handling, and portable process boundaries.",
    capability:
      "A staged Windows build path with results checked independently at each layer.",
    availability:
      "The public implementation spans derivation execution, whole-project cross-build coverage, libstore assurance, output semantics, and recursive operation.",
    adoption:
      "The upstream builder and cross-build foundation connect to a public implementation of the wider Windows runtime.",
    statusIds: [
      "available-upstream",
      "available-public-fork",
      "merged-upstream",
      "upstream-review-active",
      "validated-implementation",
    ],
    sourceIds: [
      "nixPr16347",
      "nixPr16368",
      "nixPr16411",
      "nixPr16414",
      "nixPr16449",
      "nixPr16451",
      "nixPr16453",
      "nixValidationPr1",
      "nixFork",
    ],
  },
  {
    id: "agent-operating-systems",
    family: "agents",
    system: "BASE, CARL, PAUL, and SEED",
    contribution:
      "Contributed recoverable state, session configuration seeding, schema compatibility, package-runner installation, and portable plugin and skills-directory integration across public forks.",
    capability:
      "Public implementation work that makes agent-team state and integrations more recoverable, compatible, and portable.",
    availability:
      "Session and portability changes are available in public forks. The BASE state-synchronization proposal is available on its open draft branch.",
    adoption:
      "The linked reviews distinguish merged fork changes in CARL, PAUL, and SEED from BASE's open draft proposal.",
    statusIds: [
      "available-public-fork",
      "merged-portfolio",
      "upstream-review-active",
      "validated-implementation",
    ],
    sourceIds: [
      "baseRepository",
      "carlRepository",
      "paulRepository",
      "seedRepository",
      "basePr2",
      "carlPr2",
      "carlPr3",
      "paulPr1",
      "seedPr1",
    ],
  },
  {
    id: "github-template-preflight",
    family: "agents",
    system: "Template-aware GitHub creation workflows",
    contribution:
      "Added issue and pull-request template discovery using each project's active contribution rules, inherited policy handling, fork-aware target resolution, and structure-preserving creation rules to the GitHub plugin.",
    capability:
      "Creation workflows read a project's templates and contribution targets before opening an issue or reviewed change.",
    availability:
      "Available in the GitHub plugin on the linked public fork and immutable commit.",
    adoption:
      "Integrated on the public fork's default branch as GitHub plugin version 0.1.7.",
    statusIds: ["available-public-fork", "merged-portfolio"],
    sourceIds: [
      "pluginsCommit4dd70c4",
      "pluginsFork",
      "openaiPluginsRepository",
    ],
  },
  {
    id: "rules-js-pnp",
    family: "durability",
    system: "Integrity-bound Yarn PnP for Bazel",
    contribution:
      "A zero-install importer that cross-validates Yarn 3 and 4 lock and PnP graphs before Bazel loads the project.",
    capability:
      "Resolver, cache, unplugged file, type, and executable-mode evidence is integrity-bound without running Yarn or constructing node_modules.",
    availability:
      "The experimental importer is available in the linked public fork. Its final direct verification and earlier Bazel run have different scopes; the final full Bazel gate is not recorded as passing.",
    adoption:
      "The proposal incorporates maintainer feedback. Upstream PR #2957 closed without merging; the branch remains available for inspection.",
    statusIds: [
      "available-public-fork",
      "upstream-review-closed",
      "validated-implementation",
    ],
    sourceIds: ["rulesJsPr2957", "rulesJsBranch", "rulesJsRepository"],
  },
  {
    id: "lightpanda-svg",
    family: "browser",
    system: "Typed SVG DOM for Lightpanda",
    contribution:
      "Seven dependency-ordered capability layers from prototype chains and live values through geometry, resources, and text.",
    capability:
      "An SVG foundation delivered in seven independently testable and reviewable layers.",
    availability: "All seven capability layers are available upstream.",
    adoption: "Seven linked pull requests merged upstream.",
    statusIds: [
      "available-upstream",
      "merged-upstream",
      "validated-implementation",
    ],
    sourceIds: [
      "lightpandaPr3012",
      "lightpandaPr3034",
      "lightpandaPr3030",
      "lightpandaPr3033",
      "lightpandaPr3031",
      "lightpandaPr3029",
      "lightpandaPr3032",
      "lightpandaCompleteBranch",
    ],
  },
  {
    id: "aws-labs-mcp",
    family: "agents",
    system: "AWS Labs MCP",
    contribution:
      "Richer document loading, document asset extraction, Streamable HTTP and SSE, and isolated AgentCore browser sessions.",
    capability:
      "Document and browser tool surfaces that give agents richer inputs and isolated execution contexts.",
    availability:
      "Richer document loading is available upstream. The transport, asset, and browser-session implementations remain available in the public fork.",
    adoption:
      "Document loading is integrated upstream. The other three implementations remain in the public fork; the asset-extraction proposal closed without merging upstream.",
    statusIds: [
      "available-upstream",
      "available-public-fork",
      "merged-upstream",
      "upstream-review-closed",
      "validated-implementation",
    ],
    sourceIds: [
      "awsLabsMcpPr2586",
      "awsLabsMcpPr2645",
      "awsLabsMcpPr2658",
      "awsLabsMcpPr2740",
      "awsLabsMcpFork",
      "awsLabsMcpRepository",
    ],
  },
  {
    id: "rig-bedrock",
    family: "agents",
    system: "Rig model integrations",
    contribution:
      "AWS request signing for Anthropic-compatible model calls, with credential caching and completion and streaming tests.",
    capability:
      "Agent applications can use AWS-authenticated model endpoints without adding AWS dependencies to Rig's core library.",
    availability: "Available in the public implementation linked from Rig #2387.",
    adoption: "The integration lives in rig-bedrock and is proposed upstream in #2387.",
    statusIds: ["available-public-branch", "upstream-review-active"],
    sourceIds: ["rigPr2387"],
  },
  {
    id: "aws-cloud-runtime",
    family: "cloud",
    system: "AWS CDK, AWS CDK CLI, and jsii",
    contribution:
      "Visible infrastructure changes, shared Cloud Control API hotswap, leaner jsii runtime paths, and a public extension for looped resources in CDK.",
    capability:
      "Developers can inspect supported template changes, use a shared development hotswap path, and check documented package paths against actual exports.",
    availability: "The inspection, hotswap, documentation, and runtime changes are available upstream. Looped-resource construction is available in the linked public implementation.",
    adoption: "The existing CDK, CDK CLI, and jsii changes merged upstream. CDK #36801 extends that work with Fn::ForEach constructs and references.",
    statusIds: [
      "available-upstream",
      "available-public-branch",
      "merged-upstream",
      "upstream-review-active",
      "validated-implementation",
    ],
    sourceIds: [
      "awsCdkCliPr1063",
      "awsCdkCliPr1457",
      "awsCdkPr36801",
      "awsCdkPr38675",
      "jsiiPr5054",
      "jsiiPr5055",
      "jsiiPr5056",
      "jsiiPr5057",
      "awsCdkRepository",
      "awsCdkCliRepository",
      "jsiiRepository",
    ],
  },
] as const satisfies readonly CapabilityIndexRow[];

export const homepageCapabilityIds = [
  "cloudformation-guard",
  "nix-windows",
  "agent-operating-systems",
  "rules-js-pnp",
  "lightpanda-svg",
  "aws-labs-mcp",
] as const satisfies readonly CapabilityIndexRow["id"][];

export interface PortfolioV2Content {
  readonly schemaVersion: 1;
  readonly designName: "Auditable Load Path";
  readonly identity: PortfolioIdentity;
  readonly publicRecord: PublicRecordSnapshot;
  readonly profiles: readonly ProfileLink[];
  readonly outcomes: FourOutcomeSummaries;
  readonly flagship: CaseStudy;
  readonly cases: readonly CaseStudy[];
  readonly decisions: ThreeArchitectureDecisions;
  readonly capabilityIndex: readonly CapabilityIndexRow[];
  readonly homepageCapabilityIds: readonly CapabilityIndexRow["id"][];
  readonly organizationContexts: readonly OrganizationContext[];
  readonly vocabulary: {
    readonly proof: readonly ProofVocabularyEntry[];
    readonly status: readonly StatusVocabularyEntry[];
  };
  readonly sources: typeof publicSources;
  readonly sourceUrls: PublicSourceUrlMap;
}

export const portfolioV2 = {
  schemaVersion: 1,
  designName: "Auditable Load Path",
  identity: portfolioIdentity,
  publicRecord: publicRecordSnapshot,
  profiles: profileLinks,
  outcomes: outcomeSummaries,
  flagship: automatedSecurityHelperFlagship,
  cases: caseStudies,
  decisions: architectureDecisions,
  capabilityIndex: capabilityIndexRows,
  homepageCapabilityIds,
  organizationContexts,
  vocabulary: {
    proof: proofVocabulary,
    status: statusVocabulary,
  },
  sources: publicSources,
  sourceUrls: publicSourceUrls,
} as const satisfies PortfolioV2Content;

export default portfolioV2;
