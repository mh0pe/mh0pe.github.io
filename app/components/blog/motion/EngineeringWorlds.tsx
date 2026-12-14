import { motionStories } from "@/app/data/article-motion";
import { between, chapterAt } from "./story-timing";

type LabProps = { p: typeof motionStories["slowest-shard"]; frame: number };
const widths = [260,232,220,148,126,120,100,82,62];
const lanes = [[0,1,2],[3,4,5],[6,7,8]];
const assigned = [[0,5,8],[1,4,7],[2,3,6]];
const offsets = (order: number[][]) => {
  const result: [number, number][] = [];
  order.forEach((lane, row) => {
    let x = 250;
    for (const tile of lane) { result[tile] = [x, 237 + row * 127]; x += widths[tile] + 9; }
  });
  return result;
};
const before = offsets(lanes), after = offsets(assigned);
const finish = (positions: [number, number][]) => Math.max(...positions.map(([x], i) => x + widths[i]));
const starts = [0, 300, 650], poses = [70, 430, 820], ends = [300, 650, 900];

export function ShardWorld({ p, frame }: LabProps) {
  const stage = chapterAt(frame, "slowest-shard");
  const settle = between(frame, poses[stage], ends[stage]);
  const positions = before.map(([x, y], i): [number, number] => {
    const place = stage ? between(frame, 300 + i * 6, 428) : 0;
    return [x + (after[i][0] - x) * place, y + (after[i][1] - y) * place];
  });
  return <g fill={p.ink} fontFamily="Instrument Sans, Arial, sans-serif" fontWeight="650">
    <text x="102" y="145" fontSize="48" data-mobile-label="">{["Split by name", "Place the long tests first", "Keep every test"][stage]}</text>
    {lanes.map((_, i) => <g key={i}>
      <text x="103" y={274 + i * 127} fontSize="31">Worker {i + 1}</text>
      <rect x="235" y={222 + i * 127} width="932" height="87" rx="14" fill={p.paper} stroke={p.ink} strokeOpacity=".22" />
    </g>)}
    {widths.map((w, i) => {
      const [x, y] = positions[i];
      const seat = stage === 1 ? (i < 3 ? -18 : 9) * (1 - between(frame, 430 + i * 4, 545 + i * 4))
        : stage === 2 ? -9 * (1 - between(frame, 650 + i * 4, 820)) : 0;
      return <g key={i} data-test-tile={i} transform={`translate(${x} ${y + seat + 9 * (1 - between(frame, i * 5, 70))})`}>
        <rect width={w} height="55" rx="9" fill={i < 3 ? p.accent : p.material} stroke={p.ink} strokeWidth={stage === 2 ? 1 + settle * 3 : 1} />
        <text x="15" y="37" fontSize="28">{String.fromCharCode(65 + i)}</text>
      </g>;
    })}
    {stage ? <path d={`M${finish(before)} 217v395`} stroke={p.ink} opacity=".28" strokeWidth="2" /> : null}
    <path d={`M${finish(positions)} 217v${395 * (.88 + .12 * settle)}`} stroke={p.ink} strokeWidth="3" strokeDasharray="8 9" />
    <text x="103" y="687" fontSize="36">{stage === 2 ? "Each block appears once." : "The dashed line marks the last worker to finish."}</text>
  </g>;
}

const matrix = ["Older SDK", "Newer SDK", "Newer SDK"];
export function CompatibilityWorld({ p, frame }: LabProps) {
  const stage = chapterAt(frame, "support-is-a-matrix");
  const settle = between(frame, poses[stage], ends[stage]);
  return <g fill={p.ink} fontFamily="Instrument Sans, Arial, sans-serif" fontWeight="650">
    <text x="100" y="147" fontSize="48" data-mobile-label="">{["SDK version", "Component + chip", "What the build proves"][stage]}</text>
    {["SDK version", "Component", "Chip capability", "Build check"].map((title, i) =>
      <text key={title} x={206 + i * 287} y="229" fontSize="30" textAnchor="middle">{title}</text>)}
    {matrix.map((version, row) => [version, "Camera on", row === 1 ? "Board A · CSI" : "Board B · No CSI", row === 1 ? "Included" : "No CSI check"].map((label, col) => {
      const active = stage === 0 ? col === 0 : stage === 1 ? col === 1 || col === 2 : col === 3;
      const excluded = row !== 1 && col === 3;
      const slide = 14 * (1 - between(frame, starts[stage] + (col + row) * 5, poses[stage]));
      return <g key={row + "-" + col} data-compat-cell={row + "-" + col} transform={`translate(${84 + col * 287} ${265 + row * 111 + slide})`}>
        <rect width="244" height="80" rx="10" fill={active && !excluded ? p.accent : p.paper} stroke={p.ink} strokeDasharray={excluded ? "7 6" : undefined} strokeWidth={active ? 2 + settle : 1} />
        <text x="122" y="51" textAnchor="middle" fontSize="30">{label}</text>
      </g>;
    }))}
    <text x="100" y="683" fontSize="35">Build coverage does not certify a board.</text>
  </g>;
}

type JobProps = { p: typeof motionStories["ash-github-actions"]; frame: number };
const jobs = [
  { name: "Scan", grant: "contents: read", x: 102 },
  { name: "Report", grant: "two write grants", x: 475 },
  { name: "SARIF upload", grant: "security-events", x: 848 },
] as const;
const gates = ["findings", "scanners", "database"] as const;

export function WorkflowWorld({ p, frame }: JobProps) {
  const stage = chapterAt(frame, "ash-github-actions");
  const settle = between(frame, poses[stage], ends[stage]);
  const carry = stage === 2 ? between(frame, 650, 820) : 0;
  return <g fill={p.ink} fontFamily="Instrument Sans, Arial, sans-serif" fontWeight="650">
    <text x="102" y="145" fontSize="48" data-mobile-label="">{["Scanners stay read-only", "Hold the gate", "Upload after a failure"][stage]}</text>
    {jobs.map((job, i) => <g key={job.name} data-workflow-job={i} transform={`translate(${job.x} ${222 + 9 * (1 - between(frame, i * 12, 70))})`}>
      <rect width="330" height="190" rx="14" fill={i === 0 ? p.material : p.paper} stroke={p.ink}
        strokeOpacity={i === 0 ? ".7" : ".3"} strokeWidth={i === 0 && stage === 0 ? 1 + settle * 3 : 1} />
      <text x="22" y="52" fontSize="34">{job.name}</text>
      <text x="22" y="98" fontSize="26" fontWeight="500">{job.grant}</text>
      {stage === 2 && i === 0 ? <text x="22" y="160" fontSize="26">exit 2: findings</text> : null}
    </g>)}
    {stage === 1 ? <g>
      <rect x="102" y="452" width="430" height="150" rx="14" fill="none" stroke={p.ink} strokeOpacity=".3" strokeDasharray="8 9" />
      <text x="124" y="492" fontSize="26" fontWeight="500">.ash.yaml in the branch</text>
      <rect x="610" y="452" width="568" height="150" rx="14" fill={p.paper} stroke={p.ink} strokeOpacity=".3" />
      <text x="632" y="492" fontSize="26" fontWeight="500">workflow command line</text>
      {gates.map((gate, i) => {
        const place = between(frame, 300 + i * 10, 428);
        return <g key={gate} data-workflow-gate={i} transform={`translate(${124 + i * 132 + (508 + i * 50) * place} ${516 - 4 * (1 - between(frame, 430, 600))})`}>
          <rect width={i === 0 ? 120 : 172} height="58" rx="9" fill={p.accent} stroke={p.ink} strokeWidth={1 + settle * 2} />
          <text x={i === 0 ? 60 : 86} y="38" fontSize="24" textAnchor="middle">{gate}</text>
        </g>;
      })}
    </g> : null}
    {stage === 2 ? <g>
      <path d="M267 412v88h746v-88" fill="none" stroke={p.ink} strokeOpacity=".28" strokeWidth="2" />
      <path d="M267 412v88h746v-88" fill="none" stroke={p.ink} strokeWidth="3" strokeDasharray="8 9" pathLength="1"
        opacity={.35 + .65 * carry} />
      <g data-workflow-report="" transform={`translate(${245 + 746 * carry} 468)`}>
        <path d="M0 0h30l14 14v50H0Z" fill={p.accent} stroke={p.ink} strokeWidth={1 + settle * 3} />
        <path d="M9 30h26M9 44h26" stroke={p.ink} strokeWidth="2" fill="none" />
      </g>
    </g> : null}
    <text x="103" y="687" fontSize="36">{["The job that runs the scanners cannot write.", "A branch can edit its config, not these three.", "The report still reaches code scanning."][stage]}</text>
  </g>;
}

type RouteProps = { p: typeof motionStories["nix-on-windows"]; frame: number };
const routes = [
  { name: "WSL2", steps: ["Windows", "WSL2", "Linux Nix", "Linux binary"] },
  { name: "Native", steps: ["Windows", "nix.exe", "cmd.exe", "store path"] },
] as const;
const absent = ["fixed-output", "builtin fetch", "sandbox"] as const;

export function NixWindowsWorld({ p, frame }: RouteProps) {
  const stage = chapterAt(frame, "nix-on-windows");
  const settle = between(frame, poses[stage], ends[stage]);
  const emerge = stage ? between(frame, 300, 428) : 0;
  return <g fill={p.ink} fontFamily="Instrument Sans, Arial, sans-serif" fontWeight="650">
    <text x="102" y="145" fontSize="48" data-mobile-label="">{["WSL2 runs Linux Nix", "A builder starts on Windows", "What it won't build yet"][stage]}</text>
    {routes.map((route, r) => {
      const y = 210 + r * 150, live = r === 0 || stage > 0;
      return <g key={route.name} data-nix-route={r} opacity={live ? 1 : .32}>
        <text x="103" y={y + 62} fontSize="31">{route.name}</text>
        <rect x="235" y={y} width="932" height="104" rx="14" fill={p.paper} stroke={p.ink} strokeOpacity=".22" />
        {route.steps.map((step, i) => {
          const last = r === 1 && i === 3;
          const x = 252 + i * 228 - (last ? 228 * (1 - emerge) : 0);
          return <g key={step} data-nix-step={i} transform={`translate(${x} ${y + 20 + 9 * (1 - between(frame, i * 8, 70))})`}>
            <rect width="212" height="64" rx="9" fill={last ? p.accent : p.material} stroke={p.ink}
              strokeWidth={(last && stage === 1) || (r === 0 && i === 2 && stage === 0) ? 1 + settle * 3 : 1} />
            <text x="106" y="42" fontSize="27" textAnchor="middle">{step}</text>
          </g>;
        })}
      </g>;
    })}
    {stage === 2 ? absent.map((gap, i) => <g key={gap} data-nix-gap={i} opacity={between(frame, 650 + i * 12, 820)}
      transform={`translate(${252 + i * 228} ${520 - 6 * (1 - between(frame, 650 + i * 12, 820))})`}>
      <rect width="212" height="64" rx="9" fill="none" stroke={p.ink} strokeWidth={1 + settle} strokeDasharray="8 9" />
      <text x="106" y="42" fontSize="27" textAnchor="middle" fontWeight="500">{gap}</text>
    </g>) : null}
    <text x="103" y="687" fontSize="36">{["The supported route today.", "On master since August 2026.", "Listed in the builder's own source."][stage]}</text>
  </g>;
}
