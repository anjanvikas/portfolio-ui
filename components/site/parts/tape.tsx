import { cn } from "@/lib/utils";
import { withTilt } from "@/lib/tilt";

export type TapeColor = "sky" | "pink" | "yellow" | "mint";

const COLOR: Record<TapeColor, string> = {
  sky: "bg-highlight-sky/80",
  pink: "bg-highlight-pink/80",
  yellow: "bg-highlight-yellow/80",
  mint: "bg-highlight-mint/80",
};
const SIZE = {
  sm: "w-20 h-6",
  md: "w-[110px] h-[30px]",
  lg: "w-[120px] h-8",
} as const;

export function Tape({
  color = "sky",
  size = "md",
  tilt = -3,
  className,
}: {
  color?: TapeColor;
  size?: keyof typeof SIZE;
  tilt?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={withTilt(tilt)}
      className={cn(
        "inline-block rotate-(--tilt) border-x-2 border-dashed border-sheet/70",
        COLOR[color],
        SIZE[size],
        className,
      )}
    />
  );
}
