import type { PublicUrl } from "./portfolio-v2";

export type SyndicationPlatform = "devto" | "hashnode" | "hackernoon" | "dailydev";

/** The order icons appear in on every essay. */
export const syndicationPlatforms = [
  { id: "devto", name: "DEV" },
  { id: "hashnode", name: "Hashnode" },
  { id: "hackernoon", name: "HackerNoon" },
  { id: "dailydev", name: "daily.dev" },
] as const satisfies readonly { readonly id: SyndicationPlatform; readonly name: string }[];

interface CopyPlan {
  /** Path after https://dev.to/mh0pe/ */
  readonly dev: string;
  /** daily.dev Squad post id */
  readonly dailyDev: string;
  /** DEV and daily.dev both release this essay's copy at 17:00 UTC on this day. */
  readonly releaseDay: `2026-12-${string}`;
}

// Hashnode carries every syndicated essay at the same slug. HackerNoon has these thirteen in
// editorial review; add each URL here once HackerNoon publishes it.
const copyPlans = {
  "where-the-proof-stops": { dev: "turbolean-compiler-proof-coverage-450b", dailyDev: "pq13t2hfe", releaseDay: "2026-12-03" },
  "support-is-a-matrix": { dev: "esp-idf-rust-binding-compatibility-1m0j", dailyDev: "eset3ushx", releaseDay: "2026-12-04" },
  "slowest-shard": { dev: "test-sharding-in-ci-1bh5", dailyDev: "a1kkz90o1", releaseDay: "2026-12-05" },
  "zero-findings": { dev: "what-does-zero-findings-mean-40mg", dailyDev: "vysrvcldv", releaseDay: "2026-12-06" },
  "cloud-runtime": { dev: "aws-cdk-and-jsii-feedback-1k77", dailyDev: "wjkmnxnba", releaseDay: "2026-12-07" },
  "aws-labs-mcp": { dev: "aws-labs-mcp-contributions-273h", dailyDev: "wmmjindwz", releaseDay: "2026-12-08" },
  "typed-svg-dom": { dev: "building-svg-in-lightpanda-3gl4", dailyDev: "gdoj463zj", releaseDay: "2026-12-09" },
  "integrity-bound-yarn-pnp-for-bazel": { dev: "yarn-pnp-integrity-in-bazel-2h73", dailyDev: "z8ufojyay", releaseDay: "2026-12-10" },
  "handoffs-that-carry-the-work": { dev: "handoffs-for-people-and-agents-2fl3", dailyDev: "z5odvqjyf", releaseDay: "2026-12-11" },
  "security-feedback-where-you-work": { dev: "security-feedback-at-work-h1j", dailyDev: "jetnk9ypi", releaseDay: "2026-12-12" },
  "reproducible-security-checks": { dev: "reproducible-ash-checks-fdm", dailyDev: "vmqn23oen", releaseDay: "2026-12-13" },
  "one-definition-many-agent-tools": { dev: "one-definition-15-agent-tools-1paf", dailyDev: "vaxn6bpco", releaseDay: "2026-12-14" },
  "workspace-security": { dev: "workspace-security-in-ash-5831", dailyDev: "opjh3ozaz", releaseDay: "2026-12-15" },
} as const satisfies Record<string, CopyPlan>;

export type SyndicatedSlug = keyof typeof copyPlans;

/** Essays published on the site first, with no copies elsewhere yet. They show no "Also on" row. */
export const unsyndicatedSlugs = ["ash-github-actions", "nix-on-windows"] as const;

export const syndicatedSlugs = Object.keys(copyPlans) as SyndicatedSlug[];

export interface SyndicatedCopy {
  readonly platform: SyndicationPlatform;
  readonly name: string;
  /** Live copies link; scheduled and in-review copies render dimmed. */
  readonly status: "live" | "scheduled" | "in-review";
  readonly href: PublicUrl | null;
  /** When a scheduled copy goes public. */
  readonly liveFrom: string | null;
}

const releaseTime = (day: string) => `${day}T17:00:00Z`;

/** Each essay's copies, judged live or not at `now` (the build time by default). */
export function syndicatedCopies(slug: string, now: number = Date.now()): readonly SyndicatedCopy[] {
  const plan: CopyPlan | undefined = (copyPlans as Record<string, CopyPlan>)[slug];
  if (!plan) return [];
  const scheduled = (platform: SyndicationPlatform, href: PublicUrl): Omit<SyndicatedCopy, "name"> => {
    const liveFrom = releaseTime(plan.releaseDay);
    const live = Date.parse(liveFrom) <= now;
    return { platform, status: live ? "live" : "scheduled", href: live ? href : null, liveFrom };
  };
  const byPlatform: Record<SyndicationPlatform, Omit<SyndicatedCopy, "name">> = {
    devto: scheduled("devto", `https://dev.to/mh0pe/${plan.dev}`),
    hashnode: { platform: "hashnode", status: "live", href: `https://mh0pe.hashnode.dev/${slug}`, liveFrom: null },
    hackernoon: { platform: "hackernoon", status: "in-review", href: null, liveFrom: null },
    dailydev: scheduled("dailydev", `https://daily.dev/posts/${plan.dailyDev}`),
  };
  return syndicationPlatforms.map(({ id, name }) => ({ ...byPlatform[id], name }));
}

/** Words for a copy that is not public yet, for screen readers and the tooltip. */
export function pendingCopyLabel(copy: SyndicatedCopy): string {
  if (copy.status === "scheduled" && copy.liveFrom) {
    const day = new Date(copy.liveFrom).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
    return `On ${copy.name} from ${day}`;
  }
  return `In editorial review at ${copy.name}`;
}
