// Wada ink recipes, not status codes. Every set is one complete historical combination.
// Stock, dark ink and text-safe overlays are press preparations, not extra Wada swatches.
type Hex = `#${string}`;
const recipes = {
  190: ["#111314", "#d96629", "#ebd3a2"], // Black, English Red, Ivory Buff: receipts
  229: ["#253122", "#f3a257", "#b6bfc1"], // Deep Slate Olive, Golden Yellow, Neutral Gray: ownership
  167: ["#064f6e", "#a7d4e4", "#c2ae93"], // Vandar Poel's Blue, Pale King's Blue, Ecru: boundaries
  139: ["#051230", "#97acc8", "#b6bfc1"], // Deep Indigo, Salvia Blue, Neutral Gray: records
  214: ["#4f4086", "#a36752", "#ebd3a2"], // Violet, Sudan Brown, Ivory Buff: handoffs
  174: ["#7a4456", "#f8b6ba", "#c0a9b3"], // Taupe Brown, Corinthian Pink, Grayish Lavender B: weaving
  126: ["#1c4286", "#e2b540", "#ebd3a2"], // Deep Lyons Blue, Yellow Ocher, Ivory Buff: fixed datum
  202: ["#34454c", "#96d1aa", "#b5decc"], // Slate Color, Cobalt Green, Turquoise Green: independent parts
} as const;
export const editionRuns = {
  home:190, work:229, blog:190, "automated-security-helper":229, "cloudformation-guard":190,
  "nix-windows":167, "agent-systems":214, about:174, credentials:126, proof:139, capabilities:202,
  method:126, decisions:214, models:139, "not-found":167,
  "workspace-security":229, "one-definition-many-agent-tools":214, "reproducible-security-checks":167,
  "security-feedback-where-you-work":229, "handoffs-that-carry-the-work":214,
  "integrity-bound-yarn-pnp-for-bazel":139, "typed-svg-dom":167, "aws-labs-mcp":202,
  "cloud-runtime":139, "zero-findings":190, "slowest-shard":126, "support-is-a-matrix":139, "where-the-proof-stops":167,
  "ash-github-actions":229, "nix-on-windows":167,
} as const;
function mix(a: Hex,b: Hex,weight: number): Hex {
  const c = (i:number) => Math.round(parseInt(a.slice(i,i+2),16)*weight + parseInt(b.slice(i,i+2),16)*(1-weight)).toString(16).padStart(2,"0");
  return `#${c(1)}${c(3)}${c(5)}`;
}
export function pressRun(id: keyof typeof editionRuns) {
  const number = editionRuns[id], [base, spot, ground] = recipes[number];
  const ink = mix(base, "#111314", .68), paper = mix(ground, "#ffffff", .28);
  const material = mix(ground, "#ffffff", .80);
  return { number, ink, paper, stock:paper, material, spot,
    // Diagrams set many labels ON the spot. Use a pale pull of the same pigment there.
    accent:mix(spot, "#ffffff", .60), nightSpot:mix(spot, "#ffffff", .72) };
}
