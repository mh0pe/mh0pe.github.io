import { portfolioIdentity, profileLinks, publicSources, syndicationProfiles } from "../../data/portfolio-v2";
import type { RouteMotifKey } from "../v3/RouteMotif";
import { Arrow } from "./Evidence";
import SocialIcon, { type SocialIconId } from "../SocialIcon";

// Inline so the shared route stylesheets stay inside their byte budgets.
// Away from the essays the marks stay dimmed beside their names.
const footerIconStyle = { verticalAlign: "middle", marginRight: "0.6em", opacity: 0.45 } as const;

function footerIcon(id: string): SocialIconId | null {
  if (id === "mh0pe" || id === "awsmadi") return "github";
  if (id === "devto" || id === "hashnode" || id === "hackernoon" || id === "dailydev") return id;
  return null;
}

const catalogGroups = [
  { title: "See the work", links: [["/work/", "Projects"], ["/blog/", "Writing"], ["/proof/", "Source links"]] },
  { title: "Explore the reasoning", links: [["/method/", "Philosophy"], ["/decisions/", "Architecture decisions"], ["/models/", "AI collaboration"]] },
  { title: "Get to know me", links: [["/about/", "Experience"], ["/capabilities/", "Tools other teams can use"], ["/credentials/", "Credentials"]] },
] as const;

const journeySteps = {
  work: {
    code: "Related reading",
    title: "A shared view can keep the local context.",
    description: "The decisions behind bringing security checks together without losing project ownership.",
    href: "/blog/workspace-security/",
    action: "Read the essay",
  },
  capabilities: {
    code: "Related reading",
    title: "How I think about development and AI.",
    description: "The principles behind the engineering, the collaboration, and what I leave for the next team.",
    href: "/method/",
    action: "Read my philosophy",
  },
  method: {
    code: "Related reading",
    title: "Keep the reason with the work.",
    description: "How decisions and working context can survive the next handoff.",
    href: "/blog/handoffs-that-carry-the-work/",
    action: "Read the essay",
  },
  decisions: {
    code: "Related work",
    title: "See those choices in working systems.",
    description: "Return to the projects where architectural judgment became an operating capability.",
    href: "/work/",
    action: "Explore the work",
  },
  about: {
    code: "Learning and practice",
    title: "What I have studied and earned.",
    description: "Explore credentials earned across security, cloud, AI, data, infrastructure, and industry architecture.",
    href: "/credentials/",
    action: "Explore credentials",
  },
  credentials: {
    code: "Related work",
    title: "See where that range becomes working systems.",
    description: "Move from disciplines learned to systems built, reviewed, and made available to others.",
    href: "/work/",
    action: "Explore the work",
  },
  proof: {
    code: "Related reading",
    title: "The decisions behind the changes.",
    description: "Illustrated essays connect the source work to the problems it addresses.",
    href: "/blog/",
    action: "Browse the writing",
  },
  models: {
    code: "Related work",
    title: "See how agent teams carry the work forward.",
    description: "Explore the decisions, shared context, and handoffs behind BASE, CARL, PAUL, and SEED.",
    href: "/work/agent-systems/",
    action: "Explore the agent systems",
  },
  "case-study": {
    code: "Related reading",
    title: "More decisions, explained through the work.",
    description: "Explore the illustrated essays on security, developer tools, and AI workflows.",
    href: "/blog/",
    action: "Browse the writing",
  },
} as const satisfies Record<
  RouteMotifKey,
  {
    readonly code: string;
    readonly title: string;
    readonly description: string;
    readonly href: string;
    readonly action: string;
  }
>;

export default function SiteFooter({
  compact = false,
  journeyKey,
}: {
  readonly compact?: boolean;
  readonly journeyKey?: RouteMotifKey;
}) {
  const journey = journeyKey ? journeySteps[journeyKey] : null;

  return (
    <footer className={`site-footer${compact ? " site-footer--compact" : ""}`}>
      {journey ? (
        <section className="site-footer__journey" aria-labelledby="next-chapter-title">
          <div className="shell site-footer__journey-inner">
            <p className="site-footer__journey-code">{journey.code}</p>
            <a className="site-footer__journey-link" href={journey.href}>
              <span>
                <strong id="next-chapter-title">{journey.title}</strong>
                <small>{journey.description}</small>
                <em>{journey.action}</em>
              </span>
              <span className="site-footer__journey-arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </section>
      ) : null}
      <nav className="shell site-footer__catalog" aria-labelledby="site-catalog-title">
        <h2 id="site-catalog-title">Explore the portfolio</h2>
        <div className="site-footer__catalog-grid">
          {catalogGroups.map(({ title, links }) => (
            <div className="site-footer__catalog-group" key={title}>
              <h3>{title}</h3>
              {links.filter(([href]) => href !== journey?.href).map(([href, label]) => (
                <a href={href} key={href}><span>{label}</span><span aria-hidden="true">→</span></a>
              ))}
            </div>
          ))}
        </div>
      </nav>
      <div className="shell site-footer__signature">
        <p className="site-footer__eyebrow">Madison Hope Steiner</p>
        <p className="site-footer__statement">
          Let&apos;s talk about what you&apos;re building.
        </p>
        <a className="text-action" href={publicSources.linkedinMadison.href} target="_blank" rel="noopener">
          Connect on LinkedIn<span className="visually-hidden">, opens in a new tab</span> <Arrow />
        </a>
      </div>
      <div className="shell site-footer__grid">
        <div>
          <p className="site-footer__disclosure">{portfolioIdentity.independenceNote}</p>
          <p className="site-footer__record">Open-source systems · Personal portfolio</p>
        </div>
        <nav aria-label="Profiles, essay copies and RSS">
          {[...profileLinks.filter((profile) => profile.id !== "linkedin"), ...syndicationProfiles].map((profile) => {
            const icon = footerIcon(profile.id);
            return (
              <a
                href={profile.href}
                target="_blank"
                rel="noopener"
                key={profile.id}
              >
                <span className="site-footer__profile">{icon ? <SocialIcon id={icon} size={14} style={footerIconStyle} /> : null}{profile.display}</span>
                <span className="visually-hidden">, {profile.ariaLabel}, opens in a new tab</span>
                <Arrow />
              </a>
            );
          })}
          <a href="/feed.xml" type="application/rss+xml">
            <span className="site-footer__profile"><SocialIcon id="rss" size={14} style={footerIconStyle} />RSS feed</span><span className="visually-hidden">: new essays as they are published</span> <Arrow />
          </a>
        </nav>
      </div>
    </footer>
  );
}
