import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type HighlightColor = "yellow" | "sky" | "pink" | "mint";

const BG: Record<HighlightColor, string> = {
  yellow:
    "bg-[linear-gradient(180deg,transparent_50%,var(--highlight-yellow)_50%_92%,transparent_92%)]",
  sky: "bg-[linear-gradient(180deg,transparent_50%,var(--highlight-sky)_50%_92%,transparent_92%)]",
  pink: "bg-[linear-gradient(180deg,transparent_50%,var(--highlight-pink)_50%_92%,transparent_92%)]",
  mint: "bg-[linear-gradient(180deg,transparent_50%,var(--highlight-mint)_50%_92%,transparent_92%)]",
};

const SIZE_OVERRIDE = /(^|\s)(\S+:)?text-(xs|sm|base|lg|\d?xl|\[)/;

export function Highlight({
  color = "yellow",
  children,
  className,
}: {
  color?: HighlightColor;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("box-decoration-clone px-2.5", BG[color], className)}>
      {children}
    </span>
  );
}

export function HighlightHeading({
  as: As = "h2",
  color = "yellow",
  children,
  className,
}: {
  as?: "h1" | "h2" | "h3";
  color?: HighlightColor;
  children: ReactNode;
  className?: string;
}) {
  return (
    <As
      className={cn(
        "font-display font-extrabold tracking-[-0.01em] text-ink",
        // caller size wins at every breakpoint; default only when none given
        !SIZE_OVERRIDE.test(className ?? "") && "text-4xl md:text-[44px]",
        className,
      )}
    >
      <Highlight color={color}>{children}</Highlight>
    </As>
  );
}
