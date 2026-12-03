import type { CSSProperties } from "react";
import type { MotionStory } from "../../data/article-motion";
import { EditionMotif } from "./EditionMotif";

// Keep the artwork on the paper, outside the text layout and accessibility tree.
// Every phase is a finished, server-rendered plate; scroll only changes the ink.
const layerClass = {
  cover: "edition-cover__art",
  seam: "edition-seam",
  source: "edition-colophon__art",
} as const;

export function EditionPaper({ slug, phase, index = 0 }: {
  slug: MotionStory;
  phase: keyof typeof layerClass;
  index?: number;
}) {
  return <div className={layerClass[phase]} aria-hidden="true" data-edition-phase={phase}>
    <EditionMotif slug={slug} phase={phase} index={index} />
  </div>;
}

// The article's existing print palette remains the source of truth. Theme
// styles can change ink and stock without repainting the illustrations as text.
export const editionColors = {
  "--edition-ink": "var(--edition-dark-ink, var(--art-ink))",
  "--edition-paper": "var(--edition-dark-paper, var(--art-paper))",
  "--edition-material": "var(--edition-dark-material, var(--art-light))",
  "--edition-accent": "var(--edition-dark-accent, var(--edition-spot, var(--art-pop)))",
} as CSSProperties;
