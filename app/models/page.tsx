import AttributionExplorer from "../components/AttributionExplorer";
import { RouteFrame, RouteIntro } from "../components/v2/RouteFrame";
import { routeMetadata } from "../data/route-metadata";

export const metadata = routeMetadata(
  "/models/",
  "Model collaboration",
  "Explore where model collaboration appears across Madison Hope Steiner's public work and follow each view to the linked code changes.",
);

export default function ModelsPage() {
  return (
    <RouteFrame current="models" motif="models">
      <RouteIntro
        pressId="models"
        code="Models / Collaboration"
        title="The models I work with."
        summary="See which AI models are associated with my public work, how those associations are established, and which code changes they point to."
      >
        <p className="model-reading-cue">Try comparing code changes instead of lines added. A large change can add many lines, but neither measure tells you what one model personally wrote.</p>
        <nav className="route-jump" aria-label="Model collaboration page sections">
          <a href="/models/?metric=commits#agent-collaboration">Start with code changes</a>
          <a href="/models/#agent-collaboration">Start with lines added</a>
          <a href="/proof/">How to read the public work</a>
        </nav>
      </RouteIntro>
      <div className="proof-models" data-model-explorer-root>
        <AttributionExplorer sectionCode="01 / Model composition" />
      </div>
    </RouteFrame>
  );
}
