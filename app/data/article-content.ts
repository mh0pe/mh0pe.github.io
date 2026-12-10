/** Evidence that remains readable in the page, feed, and Markdown export. */
export type ArticleProvenance = "source-excerpt" | "source-summary" | "illustrative" | "recorded-output";

interface ArticleBlockBase {
  /** A stable, article-wide identifier, independent of the block's position. */
  readonly id: string;
  readonly title: string;
  readonly caption: string;
  readonly provenance: ArticleProvenance;
  readonly sourceIds?: readonly string[];
  /** Zero-based paragraph index. Omit to place after the final paragraph. */
  readonly afterParagraph?: number;
}

export type ArticleBlock =
  | (ArticleBlockBase & {
      readonly kind: "code";
      readonly language: string;
      readonly code: string;
    })
  | (ArticleBlockBase & {
      readonly kind: "output";
      readonly language?: string;
      readonly text: string;
    })
  | (ArticleBlockBase & {
      readonly kind: "table";
      readonly columns: readonly string[];
      readonly rows: readonly (readonly string[])[];
    });

export type ArticleSectionItem =
  | { readonly kind: "paragraph"; readonly paragraph: string; readonly paragraphIndex: number }
  | { readonly kind: "block"; readonly block: ArticleBlock };

export const articleProvenanceLabels: Readonly<Record<ArticleProvenance, string>> = {
  "source-excerpt": "Source excerpt",
  "source-summary": "Source summary",
  illustrative: "Illustrative example",
  "recorded-output": "Recorded output",
};

/** Shared order for the static page and syndication, without moving story beats. */
export function articleSectionContent(section: {
  readonly paragraphs: readonly string[];
  readonly blocks?: readonly ArticleBlock[];
}): readonly ArticleSectionItem[] {
  const lastParagraph = section.paragraphs.length - 1;
  const placed = new Map<number, ArticleBlock[]>();
  const ids = new Set<string>();
  for (const block of section.blocks ?? []) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(block.id) || ids.has(block.id)) {
      throw new Error(`Article evidence needs a unique, stable ID: ${block.id}`);
    }
    ids.add(block.id);
    const after = block.afterParagraph ?? lastParagraph;
    if (!Number.isInteger(after) || after < (lastParagraph < 0 ? -1 : 0) || after > lastParagraph) {
      throw new Error(`Article evidence ${block.id} names a missing paragraph: ${after}`);
    }
    if (block.kind === "table" && (!block.columns.length || block.rows.some(row => row.length !== block.columns.length))) {
      throw new Error(`Article evidence ${block.id} needs one cell per table column.`);
    }
    placed.set(after, [...(placed.get(after) ?? []), block]);
  }
  const content: ArticleSectionItem[] = [];
  const addBlocks = (index: number) => {
    for (const block of placed.get(index) ?? []) content.push({ kind: "block", block });
  };
  addBlocks(-1);
  section.paragraphs.forEach((paragraph, paragraphIndex) => {
    content.push({ kind: "paragraph", paragraph, paragraphIndex });
    addBlocks(paragraphIndex);
  });
  return content;
}

/** Missing citations are publishing errors, not silently omitted links. */
export function articleBlockSources<T extends { readonly id: string }>(block: ArticleBlock, sources: readonly T[]): readonly T[] {
  return (block.sourceIds ?? []).map(id => {
    const source = sources.find(candidate => candidate.id === id);
    if (!source) throw new Error(`Article evidence ${block.id} has an unknown source: ${id}`);
    return source;
  });
}
