import type { CSSProperties } from "react";
import { siDailydotdev, siDevdotto, siGithub, siHackernoon, siHashnode, siRss } from "simple-icons";

// Brand marks come from the Simple Icons package (CC0); each one links to
// Madison's own profile or copy on that service. See THIRD_PARTY_NOTICES.md.
const icons = {
  github: siGithub,
  devto: siDevdotto,
  hashnode: siHashnode,
  hackernoon: siHackernoon,
  dailydev: siDailydotdev,
  rss: siRss,
} as const;

export type SocialIconId = keyof typeof icons;

/** A decorative single-colour brand mark; the surrounding link carries the name. */
export default function SocialIcon({ id, size = 18, style }: { readonly id: SocialIconId; readonly size?: number; readonly style?: CSSProperties }) {
  return (
    <svg className="site-icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" data-icon={id} style={style}>
      <path d={icons[id].path} fill="currentColor" />
    </svg>
  );
}
