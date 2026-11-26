import type { PostCard } from "@/lib/api";
import { groupSeries } from "@/lib/posts";
import { withTilt } from "@/lib/tilt";
import { cn } from "@/lib/utils";
import { LIFT_CLASSES, LIFT_FOCUS_CLASSES } from "../parts/motion";
import { SERIES_ROW_LABEL } from "./content";
import Link from "next/link";

const TILTS = [-1, 1, -0.5];

// Row of pink series cards above the list, derived from the posts list (no
// extra fetch). Renders nothing when no post belongs to a series.
export function SeriesShelf({ posts }: { posts: PostCard[] }) {
  const groups = groupSeries(posts);
  if (groups.length === 0) return null;
  return (
    <section aria-labelledby="series-row" className="mt-10">
      <h2 id="series-row" className="font-hand text-[30px] leading-none text-pencil">
        {SERIES_ROW_LABEL}
      </h2>
      <ul className="mt-4 flex flex-wrap gap-6">
        {groups.map((g, i) => (
          <li key={g.slug} className="min-w-0 flex-[0_1_300px]">
            <Link
              href={`/blog/${g.firstSlug}`}
              style={withTilt(TILTS[i % TILTS.length])}
              className={cn(
                "block rotate-(--tilt) rounded-[6px] border-2 border-line bg-sticky-pink on-color px-5 py-4 text-ink shadow-paper",
                LIFT_CLASSES,
                LIFT_FOCUS_CLASSES,
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
              )}
            >
              <span className="block font-display text-xl leading-tight font-bold">{g.name}</span>
              <span className="mt-1 block font-mono text-[13px] text-pencil">
                {g.count} {g.count === 1 ? "part" : "parts"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
