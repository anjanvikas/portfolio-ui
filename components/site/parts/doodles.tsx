import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { withTilt } from "@/lib/tilt";
import { DrawOnView } from "./draw-on-view";

type DoodleProps = {
  size?: number;
  tilt?: number;
  draw?: boolean;
  className?: string;
};

function Doodle({
  size,
  tilt = 0,
  draw = true,
  className,
  viewBox,
  children,
}: DoodleProps & { viewBox: string; children: ReactNode }) {
  // Keep the rendered stroke ~2.2px for every doodle regardless of viewBox.
  const vbWidth = Number(viewBox.split(" ")[2]);
  const strokeWidth = (2.2 * vbWidth) / (size ?? 96);
  const svg = (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={viewBox}
      width={size}
      style={withTilt(tilt)}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("block rotate-(--tilt) text-ink", !size && "w-24", className)}
    >
      {children}
    </svg>
  );
  return draw ? <DrawOnView>{svg}</DrawOnView> : svg;
}

export function DoodleArrow(p: DoodleProps) {
  return (
    <Doodle {...p} viewBox="0 0 120 90">
      <path pathLength={1} d="M10 10 C 30 70, 70 80, 108 58" />
      <path pathLength={1} d="M96 48 L 108 58 L 94 66" />
    </Doodle>
  );
}

export function DoodleSparkle(p: DoodleProps) {
  return (
    <Doodle {...p} viewBox="0 0 48 48">
      <path
        pathLength={1}
        d="M24 4 C 26 16, 32 22, 44 24 C 32 26, 26 32, 24 44 C 22 32, 16 26, 4 24 C 16 22, 22 16, 24 4 Z"
      />
    </Doodle>
  );
}

export function DoodleUnderline(p: DoodleProps) {
  return (
    <Doodle {...p} viewBox="0 0 160 16">
      <path
        pathLength={1}
        d="M4 9 C 16 2, 24 15, 38 8 S 62 2, 76 9 S 100 15, 114 8 S 140 3, 156 8"
      />
    </Doodle>
  );
}

export function DoodleCircle(p: DoodleProps) {
  return (
    <Doodle {...p} viewBox="0 0 140 70">
      <path
        pathLength={1}
        d="M74 6 C 34 4, 6 20, 8 38 C 10 58, 50 66, 86 62 C 120 58, 136 44, 130 28 C 124 12, 96 6, 60 10"
      />
    </Doodle>
  );
}

export function DoodleStar(p: DoodleProps) {
  return (
    <Doodle {...p} viewBox="0 0 48 48">
      <path
        pathLength={1}
        d="M24 5 L29 18 L43 19 L32 28 L36 42 L24 34 L12 42 L16 28 L5 19 L19 18 Z"
      />
    </Doodle>
  );
}
