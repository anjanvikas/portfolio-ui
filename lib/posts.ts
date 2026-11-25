import type { PostCard } from "@/lib/api";

const MONTH_YEAR = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "Nov 2026" from an ISO date (YYYY-MM-DD). Empty string for an unparsable date. */
export function postMonthYear(publishedAt: string): string {
  const d = new Date(`${publishedAt}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : MONTH_YEAR.format(d);
}

export type SeriesGroup = {
  slug: string;
  name: string;
  /** Posts of this series present in the list. */
  count: number;
  /** Slug of the lowest-order post, where the card links. */
  firstSlug: string;
};

/** Groups a post list by series.slug (first-seen order). Standalone posts are ignored. */
export function groupSeries(posts: readonly PostCard[]): SeriesGroup[] {
  const out = new Map<string, SeriesGroup & { order: number }>();
  for (const p of posts) {
    if (!p.series) continue;
    const cur = out.get(p.series.slug);
    if (!cur) {
      out.set(p.series.slug, {
        slug: p.series.slug,
        name: p.series.name,
        count: 1,
        firstSlug: p.slug,
        order: p.series.order,
      });
    } else {
      cur.count += 1;
      if (p.series.order < cur.order) {
        cur.order = p.series.order;
        cur.firstSlug = p.slug;
      }
    }
  }
  return [...out.values()].map(({ order: _o, ...g }) => {
    void _o;
    return g;
  });
}
