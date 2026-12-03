import { useEffect, useState, type CSSProperties } from "react";
import { AbsoluteFill, Composition, cancelRender, continueRender, delayRender, registerRoot, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ExplainerHero } from "../app/components/blog/ExplainerHero";
import { editionColors } from "../app/components/blog/EditionPaper";
import { artFor, artStyle } from "../app/data/article-art";
import { motionStorySlugs, type MotionStory } from "../app/data/article-motion";
import { pressRun } from "../app/data/wada-press";
import "../public/editorial-motion.css";

// A proof of the print itself, at its native SVG dimensions. No chapter player,
// scroll controller, JS fallback or Remotion dependency is added to the article.
type ProofProps = { story: MotionStory; staticReference: boolean };
const fps = 25;
function ExplainerProof({ story, staticReference }: ProofProps) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const [gate] = useState(() => delayRender("Load the article's own local fonts"));
  useEffect(() => {
    document.fonts.load('580 25px "Instrument Sans"')
      .then(faces => {
        if (!faces.length) throw new Error("Missing editorial proof font");
        continueRender(gate);
      }).catch(cancelRender);
  }, [gate]);
  const style = {
    ...artStyle(artFor(story)), ...editionColors, "--edition-spot": pressRun(story).spot,
    backgroundColor: "var(--edition-paper)", color: "var(--edition-ink)",
    // A frozen, frame-selected seek, never a wall-clock CSS animation.
    "--proof-delay": `-${frame / (durationInFrames - 1)}s`,
  } as CSSProperties;
  return <AbsoluteFill style={style} className={staticReference ? "proof-print" : "proof-seek"}>
    <style>{`
      @font-face { font-family: "Instrument Sans"; src: url("${staticFile("fonts/instrument-sans-variable.woff2")}") format("woff2"); font-weight: 400 700; }
      .explainer-hero { margin: 0; }
      .explainer-hero__caption { display: none; }
      .proof-seek [data-explainer-actor] { animation: var(--explainer-action, explainer-carry-part) 1s linear var(--proof-delay) both paused; }
      .proof-seek [data-explainer-trace] { animation: var(--explainer-action, none) 1s linear var(--proof-delay) both paused; }
    `}</style>
    <ExplainerHero story={story} />
  </AbsoluteFill>;
}

function ProofRoot() {
  return <Composition id="ExplainerProof" component={ExplainerProof}
    defaultProps={{ story: motionStorySlugs[0] as MotionStory, staticReference: false }}
    durationInFrames={2 * fps + 1} fps={fps} width={600} height={500} />;
}
registerRoot(ProofRoot);
