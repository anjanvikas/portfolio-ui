import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { withTilt } from "@/lib/tilt";
import { LIFT_CLASSES, LIFT_FOCUS_CLASSES } from "./motion";
import { Tape, type TapeColor } from "./tape";

export function IndexCard({
  href,
  as: As = "article",
  number,
  margin,
  stacked = false,
  tape = false,
  rule = 36,
  tilt = 0,
  lift,
  children,
  className,
}: {
  href?: string;
  as?: "div" | "article" | "nav" | "aside";
  number?: string;
  /** Red margin line; defaults to on when a number is given. Position via --card-margin (default 70px). */
  margin?: boolean;
  stacked?: boolean;
  tape?: false | TapeColor;
  rule?: 32 | 36;
  tilt?: number;
  lift?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const doLift = lift ?? !!href;
  const hasMargin = margin ?? number !== undefined;
  const style = withTilt(tilt, {
    "--rule": `${rule}px`,
  } as CSSProperties);
  const classes = cn(
    "relative block rotate-(--tilt) paper-ruled border-[1.5px] border-line rounded-[6px] text-ink",
    "leading-(--rule)",
    hasMargin ? "pr-7 pl-[calc(var(--card-margin,70px)+22px)]" : "px-[22px]",
    stacked && "shadow-stack",
    doLift && (stacked ? LIFT_CLASSES.replace("hover:shadow-lift", "") : LIFT_CLASSES),
    doLift && stacked && "hover:[box-shadow:var(--shadow-lift),var(--shadow-stack)]",
    doLift && href && (stacked ? LIFT_FOCUS_CLASSES.replace("focus-visible:shadow-lift", "") : LIFT_FOCUS_CLASSES),
    href && "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
    className,
  );
  const inner = (
    <>
      {tape && (
        <Tape
          color={tape}
          className="absolute -top-4 left-1/2 -translate-x-1/2"
        />
      )}
      {hasMargin && (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-[var(--card-margin,70px)] w-0.5 bg-margin-red"
        />
      )}
      {number !== undefined && (
        <>
          <span className="absolute left-[18px] top-0 font-hand text-[26px] leading-(--rule) text-pencil">
            {number}
          </span>
        </>
      )}
      {children}
    </>
  );
  if (href) {
    return (
      <Link href={href} style={style} className={classes}>
        {inner}
      </Link>
    );
  }
  return (
    <As style={style} className={classes}>
      {inner}
    </As>
  );
}
