import type { ReactNode } from "react";

// The reading page: a ruled sheet with a red margin line and three punched
// holes. Nothing in here transforms, tilts or animates (AC2); the sheet clips
// overflow so each text block's full-width ruling (see .md-ruled in globals.css)
// stops at the sheet edge. Below md the rule shrinks to 32px (AC1 exception,
// SCRUM-110 Q5) and the margin moves in so the column stays readable at 320px.
export function PostSheet({ children }: { children: ReactNode }) {
  return (
    <article
      className="relative min-w-0 overflow-clip rounded-[10px] border-2 border-ink bg-sheet pt-5 pr-3.5 pb-12 pl-[calc(var(--sheet-margin)+12px)] shadow-stack [--rule:32px] [--sheet-margin:28px] md:pt-14 md:pr-16 md:pb-[72px] md:pl-[calc(var(--sheet-margin)+32px)] md:[--rule:36px] md:[--sheet-margin:80px]"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-(--sheet-margin) w-0.5 bg-margin-red"
      />
      <span
        aria-hidden="true"
        className="absolute top-10 left-[5px] flex flex-col gap-[120px] md:left-[22px]"
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-3.5 rounded-full border-[1.5px] border-ink/25 bg-paper md:size-[22px]"
          />
        ))}
      </span>
      {children}
    </article>
  );
}
