import type { SeriesNav } from "@/lib/api";
import { IndexCard } from "../parts/index-card";

// Prev/next within a series, below the sheet (not inside the reading column).
export function PostNav({
  prev,
  next,
}: {
  prev: SeriesNav | null;
  next: SeriesNav | null;
}) {
  if (!prev && !next) return null;
  return (
    <nav aria-label="Series navigation" className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
      {prev ? (
        <IndexCard href={`/blog/${prev.slug}`} rule={32} className="py-4">
          <span className="block font-hand text-[22px] leading-none text-pencil">
            ← part {prev.series_order}
          </span>
          <span className="mt-1 block font-display text-lg leading-snug font-bold">
            {prev.title}
          </span>
        </IndexCard>
      ) : (
        <span className="hidden md:block" />
      )}
      {next && (
        <IndexCard href={`/blog/${next.slug}`} rule={32} className="py-4 md:text-right">
          <span className="block font-hand text-[22px] leading-none text-pencil">
            part {next.series_order} →
          </span>
          <span className="mt-1 block font-display text-lg leading-snug font-bold">
            {next.title}
          </span>
        </IndexCard>
      )}
    </nav>
  );
}
