import { ashEngineeringNotes, ashNotesPath } from "../../data/recent-public-notes";
import { turboLeanEssayPath } from "../../data/turbolean-evidence";

const imageNote = ashEngineeringNotes[0];

export function RecentWorkGraphics() {
  return (
    <section className="landing-recent-work" id="recent-work-graphics" aria-labelledby="recent-work-graphics-title">
      <h3 id="recent-work-graphics-title">Recent work</h3>
      <div className="landing-recent-work__grid">
        <article className="landing-recent-card" data-motion-once data-recent-graphic="compiler-proof">
          <p className="landing-label">TurboLean · Compiler correctness</p>
          <h4><a href={turboLeanEssayPath}>Where does the proof stop?</a></h4>
          <figure className="landing-recent-diagram landing-recent-diagram--proof" aria-label="The boundary of the compiler proof">
            <div className="landing-recent-diagram__subject">
              <span>Inside the proof</span>
              <strong>Modeled translation</strong>
            </div>
            <div className="landing-recent-diagram__subject landing-recent-diagram__subject--outside">
              <span>Outside the proof</span>
              <strong>Native execution</strong>
            </div>
            <figcaption>The proof compares modeled runs under specific conditions, not the native executable.</figcaption>
          </figure>
        </article>
        <article className="landing-recent-card" data-motion-once data-recent-graphic="image-identity">
          <p className="landing-label">Automated Security Helper · Container scans</p>
          <h4><a href={`${ashNotesPath.split("#")[0]}#${imageNote.id}`}>{imageNote.title}</a></h4>
          <figure className="landing-recent-diagram landing-recent-diagram--images" aria-label="One tag can point to two different container images">
            <div className="landing-recent-diagram__tag">Same tag</div>
            <div className="landing-recent-diagram__subject"><strong>Local build</strong></div>
            <div className="landing-recent-diagram__subject"><strong>Registry image</strong></div>
            <figcaption>Two builds can share a tag. When the scanner can identify the image by digest, it records that fingerprint.</figcaption>
          </figure>
          <a className="landing-link" href={ashNotesPath}>See more security tooling work</a>
        </article>
      </div>
    </section>
  );
}
