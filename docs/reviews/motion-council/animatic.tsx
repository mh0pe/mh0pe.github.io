import React, { useEffect, useState } from "react";
import { AbsoluteFill, cancelRender, Composition, continueRender, delayRender, Easing, interpolate, registerRoot, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// Standalone review entry. Do not import this registration into the site's
// production Remotion root. The host chooses whether and when to play it.
const FPS = 30;
const theme = {
  desk: "#e4dfd1", light: "#f4f0e5", sheet: "#fffaf0", ink: "#202821",
  muted: "#4a5349", rule: "#878a7e", dark: "#26352e", reverse: "#fff9e9",
  ghost: "#a8b1a0", red: "#c84827", notch: "#d0c9b9",
  display: '"Council Newsreader", Georgia, serif',
  sans: '"Council Instrument", Arial, sans-serif',
  ease: Easing.bezier(0.48, 0, 0.32, 1),
};

function LocalFonts() {
  const [handle] = useState(() => delayRender("Load both local proof-plate faces"));
  useEffect(() => {
    const specs = ['500 72px "Council Newsreader"', '600 30px "Council Instrument"'];
    Promise.all(specs.map((spec) => document.fonts.load(spec)))
      .then((faces) => {
        if (faces.some((list) => list.length === 0) || !specs.every((spec) => document.fonts.check(spec))) {
          throw new Error("A local proof-plate font was unavailable.");
        }
        continueRender(handle);
      })
      .catch(cancelRender);
  }, [handle]);
  return <style>{`
    @font-face {font-family:"Council Newsreader";src:url("${staticFile("fonts/newsreader-variable.woff2")}") format("woff2");font-weight:200 800}
    @font-face {font-family:"Council Instrument";src:url("${staticFile("fonts/instrument-sans-variable.woff2")}") format("woff2");font-weight:400 700}
  `}</style>;
}

function ScanSlip({ project, y }: { project: "A" | "B"; y: number }) {
  // The small clipped corners and binding slit distinguish each physical slip
  // from the single dark report sheet. All lettering is fixed print.
  const outline = "M0 0 H321 L333 12 V88 H0 Z";
  return <g transform={`translate(43 ${y})`}>
    <path d={outline} fill={theme.notch} transform="translate(2 4)" />
    <path d={outline} fill={theme.sheet} stroke={theme.rule} strokeWidth="1.25" />
    <path d="M20 12 V76" stroke={theme.rule} strokeDasharray="2.2 4.4" strokeWidth="1.1" />
    <text x="40" y="57" fill={theme.ink} fontFamily={theme.display} fontSize="43" fontWeight="500">Project {project}</text>
  </g>;
}

const grain = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='s'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.87' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23s)' opacity='.40'/%3E%3C/svg%3E\")";

function ProofPlate() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // An actual still at either end; no entrance, pulse, loop or camera drift.
  const x = interpolate(frame, [0.44 * fps, 1.70 * fps], [329, 531], {
    easing: theme.ease, extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ color: theme.ink, background: `radial-gradient(ellipse at 28% 18%, ${theme.light}, ${theme.desk} 89%)` }}>
    <LocalFonts />
    <svg width="900" height="612" viewBox="0 0 900 612" role="img" aria-label="Two scan slips, Project A and Project B, carry their names into one aggregated report.">
      <g fontFamily={theme.sans} fill={theme.ink}>
        <path d="M43 58 H857" stroke={theme.ink} strokeWidth="1.6"/>
        <text x="43" y="43" fontSize="22" fontWeight="650" letterSpacing="1.6">AUTOMATED SECURITY HELPER</text>
        <text x="857" y="43" textAnchor="end" fontSize="21" fontWeight="500" letterSpacing="1.8">FIG. 01</text>
        <text x="40" y="153" fontFamily={theme.display} fontSize="75" fontWeight="500" letterSpacing="-2.5">A result keeps its name.</text>
        <text x="43" y="219" fontSize="35" fontWeight="600" letterSpacing="-1">Scan slips</text>
        <text x="477" y="219" fontSize="35" fontWeight="600" letterSpacing="-1">Aggregated report</text>
      </g>
      <ScanSlip y={248} project="A" />
      <ScanSlip y={359} project="B" />
      <g>
        <path d="M486 257 H857 V457 H486 Z" fill={theme.notch} stroke={theme.rule}/>
        <path d="M481 252 H852 V452" fill={theme.sheet} stroke={theme.rule}/>
        <path d="M477 248 H847 V448 H477 Z" fill={theme.dark}/>
        <path d="M501 347 H823" stroke={theme.ghost} strokeWidth="1.1"/>
        {[["A", 294], ["B", 403]].map(([letter, y]) => <g key={letter} transform={`translate(0 ${y})`}>
          <path d="M519 0h24" stroke={theme.ghost} strokeWidth="1.4"/>
          <text x="562" y="13" fontSize="42" fontWeight="500" fill={theme.reverse} fontFamily={theme.display}>Project {letter}</text>
        </g>)}
      </g>
      {/* The rail and endpoint targets are print: both identities survive with
          the film paused or never fetched. Only the red registration key moves. */}
      <g fill="none" stroke={theme.rule} strokeWidth="1.8">
        <path d="M347 403 H477" strokeDasharray="2 6" />
        <path d="m460 397 8 6-8 6"/>
        <circle cx="329" cy="403" r="10.5"/>
        <circle cx="531" cy="403" r="10.5" stroke={theme.ghost}/>
      </g>
      <g transform={`translate(${x} 403)`}>
        <circle r="15.5" fill={theme.red} stroke={theme.sheet} strokeWidth="2.5"/>
        <path d="M-8.5 0h17M0 -8.5v17" fill="none" stroke={theme.sheet} strokeWidth="2"/>
      </g>
      <g fontFamily={theme.sans} fill={theme.muted}>
        <path d="M43 492 H857" stroke={theme.rule} strokeWidth="1.2"/>
        <text x="43" y="535" fontFamily={theme.display} fontSize="35" fill={theme.ink}>Two scans. One report. Each project stays identifiable.</text>
        <text x="43" y="579" fontSize="25" fontWeight="500">Illustration, not actual ASH output.</text>
      </g>
    </svg>
    <AbsoluteFill style={{ pointerEvents: "none", backgroundImage: grain, opacity: 0.12, mixBlendMode: "multiply" }} />
  </AbsoluteFill>;
}

function CouncilRoot() {
  return <Composition id="TraceProjectB" component={ProofPlate} width={900} height={612}
    durationInFrames={Math.round(2.4 * FPS)} fps={FPS} />;
}
registerRoot(CouncilRoot);
