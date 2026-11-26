import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

// The reading page: a ruled sheet with a red margin line and three punched
// holes. Nothing in here transforms, tilts or animates (AC2); the sheet clips
// overflow so each text block's full-width ruling (see .md-ruled in globals.css)
// stops at the sheet edge. Below md the rule shrinks to 32px (AC1 exception,
// SCRUM-110 Q5) and the margin moves in so the column stays readable at 320px.
//
// `compact` is for the admin editor preview, which sits in a half-width column:
// it keeps the mobile paddings and 32px rule at every viewport, uses a soft 1px
// border like the other admin panels, and lets code blocks scroll sideways.
// The public reading page never passes it, so it is unchanged.
export function PostSheet({
  children,
  compact = false,
}: {
  children: ReactNode;
  compact?: boolean;
}) {
  return (
    <article
      className={cn(
        "relative min-w-0 overflow-clip bg-sheet",
        compact
          ? "rounded-card border border-ink/15 pt-5 pr-3.5 pb-12 pl-[calc(var(--sheet-margin)+12px)] shadow-paper [--rule:32px] [--sheet-margin:28px] [&_:not(pre)>code]:[overflow-wrap:anywhere] [&_pre]:overflow-x-auto"
          : "rounded-[10px] border-2 border-line pt-5 pr-3.5 pb-12 pl-[calc(var(--sheet-margin)+12px)] shadow-stack [--rule:32px] [--sheet-margin:28px] md:pt-14 md:pr-16 md:pb-[72px] md:pl-[calc(var(--sheet-margin)+32px)] md:[--rule:36px] md:[--sheet-margin:80px]",
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-(--sheet-margin) w-0.5 bg-margin-red"
      />
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-10 flex flex-col gap-[120px]",
          compact ? "left-[5px]" : "left-[5px] md:left-[22px]",
        )}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={cn(
              "size-3.5 rounded-full border-[1.5px] border-ink/25 bg-paper",
              !compact && "md:size-[22px]",
            )}
          />
        ))}
      </span>
      {children}
    </article>
  );
}
