import type { Heading, Root, RootContent } from "mdast";
import { toString } from "mdast-util-to-string";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

import { slugify } from "@/lib/utils";

// Ids already taken on the page by something other than a body heading
// (the post wrapper is `id="top"`).
const RESERVED = ["top"];

/**
 * Slugifies heading texts in document order and de-duplicates repeats with a
 * `-2`, `-3` suffix. The TOC (extractHeadings) and the h2 renderer
 * (rehypeHeadingIds) both go through this so their ids always agree.
 */
export function headingSlugs(texts: readonly string[]): string[] {
  const used = new Set(RESERVED);
  return texts.map((text) => {
    const base = slugify(text) || "section";
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    return id;
  });
}

function collectH2(nodes: readonly RootContent[], out: string[]) {
  for (const n of nodes) {
    if (n.type === "heading" && (n as Heading).depth === 2) {
      out.push(toString(n, { includeImageAlt: false }).trim());
    } else if ("children" in n) {
      collectH2(n.children as RootContent[], out);
    }
  }
}

// Extracts the body's H2 headings (id + plain text) for the on-this-page TOC.
// Parses with the same remark pipeline as the renderer, so fenced code,
// links, emphasis and `_` all resolve the way the rendered <h2> does.
export function extractHeadings(markdown: string): { id: string; text: string }[] {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(markdown) as Root;
  const texts: string[] = [];
  collectH2(tree.children, texts);
  const ids = headingSlugs(texts);
  return texts.map((text, i) => ({ id: ids[i], text }));
}
