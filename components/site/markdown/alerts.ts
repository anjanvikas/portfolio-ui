import type { Root } from "hast";

import { headingSlugs } from "./headings";

export type AlertKind = "note" | "tip" | "important" | "warning" | "caution";

export type HastNode = {
  type?: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

const MARKER = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*\r?\n?/i;

/**
 * Detects GitHub alert syntax (`> [!NOTE]`) in a hast blockquote. Pure: returns
 * the alert kind and the first text node's value with the marker stripped, or
 * null when the blockquote is a plain quote.
 */
export function parseAlert(
  node: HastNode | undefined,
): { kind: AlertKind; firstText: HastNode; stripped: string } | null {
  if (!node || node.tagName !== "blockquote") return null;
  const p = (node.children ?? []).find((c) => c.type === "element" && c.tagName === "p");
  const first = p?.children?.[0];
  if (!first || first.type !== "text" || typeof first.value !== "string") return null;
  const m = MARKER.exec(first.value);
  if (!m) return null;
  return {
    kind: m[1].toLowerCase() as AlertKind,
    firstText: first,
    stripped: first.value.slice(m[0].length),
  };
}

function walk(node: HastNode) {
  if (node.tagName === "blockquote") {
    const alert = parseAlert(node);
    if (alert) {
      alert.firstText.value = alert.stripped;
      node.properties = { ...node.properties, "data-alert": alert.kind };
    }
  }
  for (const c of node.children ?? []) walk(c);
}

/** rehype plugin: tags alert blockquotes with `data-alert` and strips the marker. */
export function rehypeAlerts() {
  return (tree: Root) => walk(tree as unknown as HastNode);
}

function hastText(node: HastNode): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(hastText).join("");
}

function collectH2(node: HastNode, out: HastNode[]) {
  if (node.tagName === "h2" && node.properties?.id !== "footnote-label") out.push(node);
  for (const c of node.children ?? []) collectH2(c, out);
}

/** rehype plugin: gives every body h2 the same de-duplicated id the TOC links to. */
export function rehypeHeadingIds() {
  return (tree: Root) => {
    const h2s: HastNode[] = [];
    collectH2(tree as unknown as HastNode, h2s);
    const ids = headingSlugs(h2s.map(hastText).map((t) => t.trim()));
    h2s.forEach((h, i) => {
      h.properties = { ...h.properties, id: ids[i] };
    });
  };
}

export const ALERT_STYLE: Record<
  AlertKind | "plain",
  { bg: string; label: string; tape: "sky" | "mint" | "yellow" | "pink" }
> = {
  plain: { bg: "bg-sticky on-color", label: "", tape: "yellow" },
  note: { bg: "bg-sticky-sky on-color", label: "note", tape: "sky" },
  tip: { bg: "bg-sticky-mint on-color", label: "tip", tape: "mint" },
  important: { bg: "bg-sticky on-color", label: "important", tape: "yellow" },
  warning: { bg: "bg-sticky-pink on-color", label: "heads up", tape: "pink" },
  caution: { bg: "bg-sticky-pink on-color", label: "careful", tape: "pink" },
};
