import type { CSSProperties } from "react";

/** Maximum static tilt, in degrees, for every notebook part (SCRUM-106 AC2). */
export const MAX_TILT = 3;

const warned = new Set<number>();

export function clampTilt(deg: number | undefined): number {
  if (deg === undefined || Number.isNaN(deg)) return 0;
  const clamped = Math.min(MAX_TILT, Math.max(-MAX_TILT, deg));
  if (
    clamped !== deg &&
    process.env.NODE_ENV !== "production" &&
    !warned.has(deg)
  ) {
    warned.add(deg);
    console.warn(
      `[tilt] ${deg}deg is outside +-${MAX_TILT}deg; clamped to ${clamped}deg`,
    );
  }
  return clamped;
}

export function tiltStyle(deg: number | undefined): CSSProperties {
  return { "--tilt": `${clampTilt(deg)}deg` } as CSSProperties;
}

/** Caller style first, then --tilt, so callers cannot override the cap. */
export function withTilt(
  deg: number | undefined,
  style?: CSSProperties,
): CSSProperties {
  return { ...style, ...tiltStyle(deg) };
}
