import Link from "next/link";

import type { SeriesDetail } from "@/lib/api";
import { withTilt } from "@/lib/tilt";
import { SERIES_CARD_LABEL } from "./content";

// "This series" pink card beside the page: one pill row per published part, the
// current part inked in. Published parts only (the series API is published-only).
export function SeriesCard({
  series,
  currentSlug,
}: {
  series: SeriesDetail;
  currentSlug: string;
}) {
  if (series.posts.length === 0) return null;
  return (
    <nav
      aria-label={series.title}
      style={withTilt(1)}
      className="rotate-(--tilt) rounded-[6px] border-2 border-line bg-sticky-pink on-color px-[22px] pt-[22px] pb-[18px] text-ink"
    >
      <p className="mb-3 font-hand text-[26px] leading-none">{SERIES_CARD_LABEL}</p>
      <ol className="flex max-h-[28vh] flex-col gap-2 overflow-y-auto text-[15px]">
        {series.posts.map((p) => {
          const label = `${p.series_order} · ${p.title}`;
          const rowCls = "block rounded-[8px] border-[1.5px] border-line px-3 py-2";
          return (
            <li key={p.slug}>
              {p.slug === currentSlug ? (
                <span aria-current="page" className={`${rowCls} bg-primary text-primary-foreground`}>
                  {label}
                </span>
              ) : (
                <Link
                  href={`/blog/${p.slug}`}
                  className={`${rowCls} bg-sheet hover:bg-glow-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus`}
                >
                  {label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
