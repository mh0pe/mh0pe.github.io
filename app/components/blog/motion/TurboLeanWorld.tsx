import type { ReactNode } from "react";
import { motionStories } from "@/app/data/article-motion";
import { formatDeclarationCount as count, turboLeanReceipt } from "@/app/data/turbolean-evidence";
import { between, chapterAt } from "./story-timing";

type Ink = { ink: string; paper: string; material: string; accent: string };
const heading = ["One lowering path", "Follow the whole call chain", "The proof stops at the model", "The pinned coverage receipt"];
const column = [98, 492, 886];

function Label({ x, y, text, p, size = 45, end, mobile = true }: {
  x: number; y: number; text: ReactNode; p: Ink; size?: number; end?: boolean; mobile?: boolean;
}) {
  return <text x={x} y={y} textAnchor={end ? "end" : "start"} fill={p.ink} fontSize={size} data-mobile-label={mobile || undefined}>{text}</text>;
}

function Cell({ x, y, name, p, outside }: { x: number; y: number; name: string; p: Ink; outside?: boolean }) {
  return <g>
    <rect x={x} y={y} width="294" height="118" rx="11" fill={outside ? p.paper : p.material} stroke={p.ink} strokeWidth="3" strokeDasharray={outside ? "10 7" : undefined} />
    <Label x={x + 24} y={y + 74} text={name} p={p} />
  </g>;
}

function Line({ d, p, progress = 1, width = 7 }: { d: string; p: Ink; progress?: number; width?: number }) {
  return <g fill="none" strokeLinecap="round">
    <path d={d} stroke={p.ink} strokeWidth="3" strokeOpacity=".32" strokeDasharray="7 10" />
    <path d={d} stroke={p.ink} strokeWidth={width} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - progress} />
  </g>;
}

const beats = motionStories["where-the-proof-stops"].chapters;

export function TurboLeanWorld({ p, frame, id }: { p: Ink; frame: number; id: string }) {
  const phase = chapterAt(frame, "where-the-proof-stops");
  const { start, end } = beats[phase];
  const travel = between(frame, start, end);
  const visible = .5 + .5 * travel;
  return <g data-turbo-beat={phase} fill={p.ink} fontFamily="Instrument Sans, Arial, sans-serif" fontWeight="650">
    <Label x={98} y={135} text={heading[phase]} p={p} size={58} />
    {phase === 0 ? <g data-proof-boundary="single-lowering">
      <path d="M120 240H1155" stroke={p.ink} strokeWidth="3" strokeDasharray="6 12" opacity=".55" />
      <circle cx={120 + 1035 * travel} cy="240" r={14 + 5 * travel} fill={p.accent} stroke={p.ink} strokeWidth="3" />
      {["LCNF input", "Lowerer", "LNIR output"].map((name, i) => <Cell key={name} x={column[i]} y={301} name={name} p={p} />)}
      <Line d="M404 360H480M798 360H874" p={p} progress={visible} />
      <g transform={`translate(0 ${16 * (1 - travel)})`} opacity={visible}>
        <path d="M102 487V544H1178V487" stroke={p.ink} strokeWidth="3" strokeDasharray="9 8" fill="none" />
        <Label x={98} y={637} text="One path for the caller and the theorem" p={p} />
      </g>
    </g> : null}
    {phase === 1 ? <g data-proof-boundary="local-call-conditions">
      {[false, true].map((missing, row) => {
        const y = row ? 531 : 268;
        return <g key={String(missing)} data-call-route={missing ? "outside" : "eligible"}>
          <Label x={98} y={y - 29} text={missing ? "Outside this proof" : "In scope, if the chain qualifies"} p={p} />
          {["Caller", "Helper", missing ? "Unknown" : "Leaf"].map((name, i) =>
            <Cell key={name} x={column[i]} y={y} name={name} p={p} outside={missing && i === 2} />)}
          {missing ? <path d="M405 590H480M800 590H874" stroke={p.ink} strokeWidth="3" strokeDasharray="8 8" />
            : <Line d="M404 327H480M798 327H874" p={p} progress={visible} width={5 + 3 * travel} />}
        </g>;
      })}
      <circle cx={262 + 875 * travel} cy="429" r="11" fill={p.accent} stroke={p.ink} strokeWidth="2" />
    </g> : null}
    {phase === 2 ? <g data-proof-boundary="modeled-only">
      <rect x="82" y="203" width="739" height="470" rx="16" fill={p.material} fillOpacity=".45" stroke={p.ink} strokeDasharray="9 8" strokeWidth="3" />
      <Label x={113} y={272} text="Compared by the theorem" p={p} />
      <Label x={886} y={272} text="Outside it" p={p} />
      <Cell x={117} y={336} name="Source run" p={p} />
      <Cell x={490} y={336} name="Target run" p={p} />
      <Cell x={886} y={336} name="Native code" p={p} outside />
      <Line d="M131 505v51H768v-51" p={p} progress={visible} />
      <rect x="118" y="562" width={650 * visible} height="16" rx="5" fill={p.accent} />
      <Label x={117} y={630} text="Same value and modeled heap" p={p} />
      <path d="M851 196V690" stroke={p.ink} strokeWidth={3 + 3 * travel} strokeDasharray="11 10" />
      <path d="M801 395H877" stroke={p.ink} strokeOpacity=".55" strokeWidth="2" strokeDasharray="7 7" />
    </g> : null}
    {phase === 3 ? <g data-proof-boundary="measured-receipt">
      <defs><pattern id={id + "-no-proof"} patternUnits="userSpaceOnUse" width="12" height="12"><rect width="12" height="12" fill={p.accent}/><path d="M2 0V12" stroke={p.ink} strokeWidth="2"/></pattern><pattern id={id + "-excluded"} patternUnits="userSpaceOnUse" width="15" height="15"><path d="M0 15 15 0" stroke={p.ink} strokeWidth="3" opacity=".26" /></pattern></defs>
      {turboLeanReceipt.rows.map((row, i) => {
        const y = 244 + i * 143;
        const proved = 1084 * row.proved / row.total;
        const unproved = 1084 * row.loweredUnproved / row.total;
        const excluded = 1084 - proved - unproved;
        const reveal = .6 + .4 * between(frame, start + i * 25, end);
        return <g key={row.id} data-turbo-corpus={row.id}>
          <Label x={98} y={y - 20} text={row.label} p={p} />
          <Label x={1182} y={y - 20} text={count(row.proved) + " / " + count(row.total)} p={p} end />
          <g transform={`translate(98 ${y}) scale(1 ${reveal})`}>
            <rect width="1084" height="62" fill={p.paper} stroke={p.ink} strokeWidth="3" />
            <rect data-turbo-category="proved" width={proved} height="62" fill={p.material} />
            <rect data-turbo-category="translated-without-proof" x={proved} width={unproved} height="62" fill={`url(#${id}-no-proof)`} />
            <rect data-turbo-category="rejected" x={proved + unproved} width={excluded} height="62" fill={`url(#${id}-excluded)`} />
            <rect width="1084" height="62" fill="none" stroke={p.ink} strokeWidth="3" />
          </g>
        </g>;
      })}
      {[["Proved", p.material, 98], ["No proof", `url(#${id}-no-proof)`, 466], ["Rejected", `url(#${id}-excluded)`, 850]].map(([text, fill, at]) =>
        <g key={text}><rect x={at} y="678" width="46" height="40" fill={String(fill)} stroke={p.ink} strokeWidth="2" /><Label x={Number(at) + 62} y={711} text={text} p={p} /></g>)}
      <Label x={98} y={761} text="Batteries count corrected: 59 to 53" p={p} size={30} />
    </g> : null}
  </g>;
}
