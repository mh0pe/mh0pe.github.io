import { pressRun } from "./wada-press";
/** Art for the page itself. Route aliases use their canonical page's edition. */
export type RoutePressEntry = Readonly<{
  label: string;
  stock: `#${string}`;
  ink: `#${string}`;
  accent: `#${string}`;
  material: `#${string}`;
  gesture: string;
  description: string;
}>;

export const routePress = {
  home: {
    label: "The missing check",
    ...pressRun("home"),
    gesture: "reveal",
    description: "Two scan records report zero. The top sheet lifts to expose a gap in the row of planned checks beneath it: one check never ran. These are illustrations, not scan output.",
  },
  work: {
    label: "Four project drawers",
    ...pressRun("work"),
    gesture: "fan",
    description: "A tool chest holds four shallow drawers. They fan open just far enough to distinguish security scanning, policy testing, Windows builds and agent handoffs. Each drawer opens a different project, not a higher rank.",
  },
  blog: {
    label: "The writing desk",
    ...pressRun("blog"),
    gesture: "riffle",
    description: "An open broadsheet sits over a stack of folded sections. The front corner turns from the featured essay toward the topic index; the headlines stay where the reader found them.",
  },
  "automated-security-helper": {
    label: "One report, separate projects",
    ...pressRun("automated-security-helper"),
    gesture: "collate",
    description: "Project slips pass through separate teeth of a comb into one report behind them. Each slip keeps its project mark, so the reader can follow a finding back to its owner.",
  },
  "cloudformation-guard": {
    label: "The rule and its test",
    ...pressRun("cloudformation-guard"),
    gesture: "register",
    description: "A cut rule and its matching test line up like a printing die and its impression. The mark on the sheet behind them belongs to that rule: a failure by itself does not say which rule failed.",
  },
  "nix-windows": {
    label: "Inside the Windows build",
    ...pressRun("nix-windows"),
    gesture: "bridge",
    description: "A small build arch nests inside a larger one. The first footing marks the upstream Windows builder; the span beyond it describes further work in the public fork, not an upstream release.",
  },
  "agent-systems": {
    label: "What crosses the session break",
    ...pressRun("agent-systems"),
    gesture: "relay",
    description: "Two reels sit on opposite sides of a session break. A strip of punched tape carries the reviewed decision and its working context across the gap; the entire conversation need not travel with it.",
  },
  about: {
    label: "Experience across industries",
    ...pressRun("about"),
    gesture: "weave",
    description: "Threads of security, finance, automotive data and cloud infrastructure interlace on a fixed loom. One crossing comes forward at a time, leaving the named organizations and the scope of Madison’s work distinct.",
  },
  credentials: {
    label: "The issuer’s mark",
    ...pressRun("credentials"),
    gesture: "emboss",
    description: "A seal press meets the paper beneath it and leaves a relief impression. The seal is an illustration; each actual credential keeps its own name and link to the issuer’s record on Credly.",
  },
  proof: {
    label: "Read the original record",
    ...pressRun("proof"),
    gesture: "trace",
    description: "A loupe crosses a sheet of public records and settles over one line. The closer view leads from a result to its release, review or implementation; those records answer different questions.",
  },
  capabilities: {
    label: "Where the parts fit",
    ...pressRun("capabilities"),
    gesture: "fit",
    description: "An exploded joint shows the faces of two pieces before they fit together. The fixed socket is a team’s need; the moving piece is a named capability with code or documentation to inspect.",
  },
  method: {
    label: "Keep the constraint fixed",
    ...pressRun("method"),
    gesture: "scribe",
    description: "One point of a compass rests on the constraint while its pencil draws an arc of possible designs. Exploring more options does not move responsibility for the choice away from Madison.",
  },
  decisions: {
    label: "The cost of the choice",
    ...pressRun("decisions"),
    gesture: "pivot",
    description: "A beam pivots on a fixed fulcrum with a decision on one side and its cost on the other. Testing which policy rule failed takes more upkeep than checking an exit code; neither side disappears.",
  },
  models: {
    label: "Where an association comes from",
    ...pressRun("models"),
    gesture: "align",
    description: "Two star charts align over the same code change. A recorded association and an inferred one keep different marks; neither is a measurement of how many lines a model wrote.",
  },
  "not-found": {
    label: "The map beyond the tear",
    ...pressRun("not-found"),
    gesture: "turn",
    description: "A route ends at the torn edge of an atlas. The loose corner turns to reveal an intact sheet with three ways back: the portfolio, selected work and the public record.",
  },
} as const satisfies Record<string, RoutePressEntry>;

export type RoutePressKey = keyof typeof routePress;
