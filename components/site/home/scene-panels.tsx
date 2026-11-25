import type { ReactNode } from "react";

// Pure SVG line scenes drawn when a checklist item is ticked. Strokes use the
// ink token, fills map to the highlight tokens. Every shape carries
// pathLength=1 so the `doodle-draw` utility can animate it; under reduced
// motion the global kill switch ends the draw instantly (fully drawn).
function Scene({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 120 300"
      fill="none"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="doodle-draw size-full stroke-ink"
    >
      {children}
    </svg>
  );
}

export function ScenePanel1() {
  return (
    <Scene label="Panel one: a sunrise over hills">
      <circle pathLength={1} cx="60" cy="110" r="26" className="fill-highlight-yellow" />
      <line pathLength={1} x1="60" y1="64" x2="60" y2="74" />
      <line pathLength={1} x1="96" y1="80" x2="89" y2="87" />
      <line pathLength={1} x1="24" y1="80" x2="31" y2="87" />
      <path pathLength={1} d="M0 210 C 30 170, 60 190, 120 160 L120 300 L0 300 Z" className="fill-highlight-mint" />
      <path pathLength={1} d="M0 250 C 40 220, 80 240, 120 220" />
    </Scene>
  );
}

export function ScenePanel2() {
  return (
    <Scene label="Panel two: a desk with a laptop and a plant">
      <path pathLength={1} d="M10 200 H110" />
      <path pathLength={1} d="M20 200 V280 M100 200 V280" />
      <path pathLength={1} d="M30 196 L40 150 H86 L94 196 Z" className="fill-highlight-sky" />
      <path pathLength={1} d="M52 150 V140" />
      <path pathLength={1} d="M14 196 V176 H30 V196" className="fill-highlight-pink" />
      <path pathLength={1} d="M22 176 C 14 160, 18 150, 22 146 C 26 150, 32 160, 22 176" />
    </Scene>
  );
}

export function ScenePanel3() {
  return (
    <Scene label="Panel three: three friends waving">
      <circle pathLength={1} cx="30" cy="150" r="12" className="fill-highlight-yellow" />
      <circle pathLength={1} cx="60" cy="138" r="12" className="fill-highlight-sky" />
      <circle pathLength={1} cx="90" cy="150" r="12" className="fill-highlight-mint" />
      <path pathLength={1} d="M30 162 V210 M18 180 H42 M30 210 L20 240 M30 210 L40 240" />
      <path pathLength={1} d="M60 150 V200 M60 168 L44 150 M60 168 L76 178 M60 200 L50 232 M60 200 L70 232" />
      <path pathLength={1} d="M90 162 V210 M78 180 H102 M90 210 L80 240 M90 210 L100 240" />
    </Scene>
  );
}

export const SCENE_PANELS = [ScenePanel1, ScenePanel2, ScenePanel3] as const;
