import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { withTilt } from "@/lib/tilt";

const COLOR = {
  yellow: "bg-highlight-yellow on-color",
  sky: "bg-highlight-sky on-color",
  pink: "bg-highlight-pink on-color",
  mint: "bg-highlight-mint on-color",
  sheet: "bg-sticker-plain on-color",
} as const;

export function Sticker({
  color = "mint",
  shape = "rounded",
  tilt = 2,
  wobble = true,
  children,
  className,
}: {
  color?: keyof typeof COLOR;
  shape?: "rounded" | "pill";
  tilt?: number;
  wobble?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      style={withTilt(tilt)}
      className={cn(
        "inline-flex items-center px-[22px] py-3 border-2 border-line font-bold text-lg text-ink shadow-sticker rotate-(--tilt)",
        COLOR[color],
        shape === "pill" ? "rounded-full" : "rounded-[10px]",
        wobble && "motion-safe:hover:animate-wobble",
        className,
      )}
    >
      {children}
    </span>
  );
}
