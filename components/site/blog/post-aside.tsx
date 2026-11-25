import { cn } from "@/lib/utils";
import type { SeriesDetail } from "@/lib/api";
import { PostToc } from "../post-toc";
import { SeriesCard } from "./series-card";

// Index cards beside the page: TOC then series. Sticky once it sits beside the
// sheet; below that it wraps under the sheet (the TOC then lives above it).
export function PostAside({
  headings,
  series,
  currentSlug,
}: {
  headings: { id: string; text: string }[];
  series: SeriesDetail | null;
  currentSlug: string;
}) {
  const hasToc = headings.length >= 2;
  const hasSeries = series !== null && series.posts.length > 0;
  if (!hasToc && !hasSeries) return null;
  return (
    <aside
      className={cn(
        "flex min-w-0 flex-[1_1_260px] flex-col gap-7 min-[980px]:sticky min-[980px]:top-6",
        // Below 980px only the series card shows; skip an empty landmark.
        !hasSeries && "max-[979px]:hidden",
      )}
    >
      <PostToc headings={headings} />
      {hasSeries && <SeriesCard series={series} currentSlug={currentSlug} />}
    </aside>
  );
}
