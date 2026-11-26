import type { PinColor } from "@/components/site/parts/push-pin";
export type SlotTint = "sky" | "yellow" | "pink" | "mint";

export type Tab = { label: string; key: string; count: number };

export const ALL_KEY = "__all";

/** Trim, drop empties, dedupe case-insensitively (first casing wins), keep order. */
export function uniqueTags(tags: readonly string[] | null | undefined): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of tags ?? []) {
    const t = raw.trim();
    if (!t) continue;
    const k = t.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(t);
  }
  return out;
}

/** Four-digit year from an ISO date, else null. Tolerates undefined from an older API. */
export function projectYear(publishedAt: string | null | undefined): string | null {
  const m = /^\d{4}/.exec(publishedAt ?? "");
  return m ? m[0] : null;
}

/** Anything with a tag list (projects, posts) can be tabbed. */
type Tagged = { tags: readonly string[] | null | undefined };

export function buildTabs(projects: readonly Tagged[]): Tab[] {
  const counts = new Map<string, Tab>();
  for (const p of projects) {
    for (const t of uniqueTags(p.tags)) {
      const k = t.toLowerCase();
      const cur = counts.get(k);
      if (cur) cur.count += 1;
      else counts.set(k, { label: t, key: k, count: 1 });
    }
  }
  const tags = [...counts.values()].sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label),
  );
  return [{ label: "All", key: ALL_KEY, count: projects.length }, ...tags];
}

export function matchesTab(project: Tagged, key: string): boolean {
  if (key === ALL_KEY) return true;
  return uniqueTags(project.tags).some((t) => t.toLowerCase() === key);
}

/** Tab tints cycle yellow (All), sky, pink, mint. Tokens only. */
export const TAB_TINTS = [
  "bg-highlight-yellow on-color",
  "bg-highlight-sky on-color",
  "bg-highlight-pink on-color",
  "bg-highlight-mint on-color",
] as const;

type Slot = { tilt: number; pin: PinColor; tint: SlotTint; offset: boolean };

const SLOT_TILTS = [-3, 2.5, -1, 1.5, -2.5, 3];
const SLOT_PINS: PinColor[] = ["red", "blue", "green"];
const SLOT_TINTS: SlotTint[] = ["sky", "yellow", "pink", "mint"];

/** Six canvas slots (tilt, pin, tint, offset); cycle by index in the unfiltered list. */
export const SLOTS: Slot[] = SLOT_TILTS.map((tilt, i) => ({
  tilt,
  pin: SLOT_PINS[i % SLOT_PINS.length],
  tint: SLOT_TINTS[i % SLOT_TINTS.length],
  offset: i === 1 || i === 4,
}));

export function slotFor(index: number): Slot {
  return SLOTS[index % SLOTS.length];
}

/** Returns the URL only when it is an http(s) link, else "" (guards CMS-entered hrefs). */
export function httpUrl(url: string | null | undefined): string {
  const u = (url ?? "").trim();
  return /^https?:\/\//i.test(u) ? u : "";
}
