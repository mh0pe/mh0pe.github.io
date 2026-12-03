import { SourceLink } from "../components/v2/Evidence";
import { RouteFrame, RouteIntro } from "../components/v2/RouteFrame";
import { architectureDecisions, publicSources } from "../data/portfolio-v2";
import { routeMetadata } from "../data/route-metadata";

export const metadata = routeMetadata(
  "/decisions/",
  "Architecture decision register",
  "Explore Madison Hope Steiner's architecture decisions across policy correctness, agent integration, and browser delivery, with trade-offs and public work.",
);

export default function DecisionsPage() {
  return (
    <RouteFrame current="decisions" motif="decisions">
      <RouteIntro pressId="decisions" code="Architecture decisions" title="The trade-off is part of the architecture." summary="A policy test can fail for the wrong reason. I chose to test the rule that produced the failure, not just the exit code. It takes more work to maintain those tests, but they protect the meaning of the result.">
        <a className="hope-text-link" href="#guard-fail-closed">Read the policy testing decision</a>
      </RouteIntro>
      <section className="route-section" aria-labelledby="decision-register-title">
        <div className="shell">
          <h2 id="decision-register-title" className="visually-hidden">Architecture decisions</h2>
          <ol className="decision-pages">
            {architectureDecisions.map((decision) => (
              <li key={decision.id} id={decision.id}>
                <article>
                  <div className="decision-pages__index"><span>{decision.number}</span><small>{decision.family}</small></div>
                  <div className="decision-pages__body">
                    <p className="micro-label">Question</p><h3 className="decision-pages__question">{decision.question}</h3>
                    <dl>
                      <div><dt>Decision</dt><dd>{decision.decision}</dd></div>
                      <div><dt>Result</dt><dd>{decision.consequence}</dd></div>
                      <div><dt>Trade-off</dt><dd>{decision.tradeoff}</dd></div>
                    </dl>
                    <p><a className="hope-text-link" href={decision.reading.href}>{decision.reading.label}</a></p>
                    <p className="micro-label" id={`${decision.id}-sources`}>Public sources</p>
                    <div className="decision-pages__proofs" role="group" aria-labelledby={`${decision.id}-sources`}>
                      {decision.sourceIds.map((sourceId) => <SourceLink sourceId={sourceId} key={sourceId}>{publicSources[sourceId].label}</SourceLink>)}
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </RouteFrame>
  );
}
