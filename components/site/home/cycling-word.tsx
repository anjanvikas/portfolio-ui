"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { tiltStyle } from "@/lib/tilt";
import type { HighlightColor } from "../parts/highlight";

const RM_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeRM(cb: () => void) {
  const mq = window.matchMedia(RM_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getRM = () => window.matchMedia(RM_QUERY).matches;
const getRMServer = () => false;

type Mode = "auto" | "paused" | "playing";

type HeadlineState = {
  index: number;
  reduced: boolean;
  paused: boolean;
  toggle: () => void;
};

const HeadlineContext = createContext<HeadlineState | null>(null);

function subscribeVis(cb: () => void) {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}
const getHidden = () => document.visibilityState === "hidden";
const getHiddenServer = () => false;

/**
 * Owns the cycling state for the hero's left page. The interval stops under
 * reduced motion (and resets to word 0), while the tab is hidden, and (in
 * "auto" mode) while the page has hover or focus-within. The toggle is an
 * explicit override: Pause stops it, Play runs it even while hovered
 * (WCAG 2.2.2). `className` styles the wrapper (the ruled page).
 */
export function HeadlineScope({
  count,
  intervalMs = 2200,
  className,
  children,
}: {
  count: number;
  intervalMs?: number;
  className?: string;
  children: ReactNode;
}) {
  const reduced = useSyncExternalStore(subscribeRM, getRM, getRMServer);
  const hidden = useSyncExternalStore(subscribeVis, getHidden, getHiddenServer);
  const [tick, setTick] = useState(0);
  const [mode, setMode] = useState<Mode>("auto");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const running =
    !reduced &&
    !hidden &&
    count > 1 &&
    (mode === "playing" || (mode === "auto" && !hovered && !focused));
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setTick((t) => t + 1), intervalMs);
    return () => clearInterval(id);
  }, [running, intervalMs]);

  // Under reduced motion the word is always the first one (AC2).
  const index = reduced ? 0 : tick % count;
  const paused = mode === "paused";

  return (
    <HeadlineContext.Provider
      value={{
        index,
        reduced,
        paused,
        toggle: () => setMode(paused ? "playing" : "paused"),
      }}
    >
      <div
        className={className}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null))
            setFocused(false);
        }}
      >
        {children}
      </div>
    </HeadlineContext.Provider>
  );
}

function useHeadline(): HeadlineState {
  const ctx = useContext(HeadlineContext);
  if (!ctx) throw new Error("Headline parts must be inside <HeadlineScope>");
  return ctx;
}

/**
 * The hero <h1>. Accessible name is the static sentence; the visual prefix and
 * cycling word are aria-hidden (no aria-live, it would announce every tick).
 */
// Hero word: the see-through glow per colour (same as the marker fill in light).
const GLOW_BG: Record<HighlightColor, string> = {
  yellow: "bg-glow-yellow",
  sky: "bg-glow-sky",
  pink: "bg-glow-pink",
  mint: "bg-glow-mint",
};

export function CyclingWord({
  words,
  srText,
  className,
}: {
  words: readonly { word: string; color: HighlightColor }[];
  srText: string;
  className?: string;
}) {
  const { index } = useHeadline();
  const current = words[index] ?? words[0];
  return (
    <h1 className={className}>
      <span className="sr-only">{srText}</span>
      <span aria-hidden="true">
        I build software <br className="hidden md:inline" />
        that feels{" "}
        <span
          key={index}
          style={tiltStyle(-1.5)}
          className={cn(
            "inline-block rotate-(--tilt) rounded-md px-3.5 motion-safe:animate-pop",
            GLOW_BG[current.color],
          )}
        >
          {current.word}
        </span>
      </span>
    </h1>
  );
}

/** Decorative hint; hidden when the headline does not cycle (reduced motion). */
export function HeadlineHint({ children }: { children: ReactNode }) {
  const { reduced } = useHeadline();
  if (reduced) return null;
  return (
    <p aria-hidden="true" className="font-hand text-[22px] leading-none text-pencil">
      {children}
    </p>
  );
}

/**
 * Pause toggle. The label is static; state is exposed only via aria-pressed.
 * Not rendered under reduced motion (nothing to pause).
 */
export function HeadlinePause() {
  const { reduced, paused, toggle } = useHeadline();
  if (reduced) return null;
  return (
    <button
      type="button"
      aria-pressed={paused}
      onClick={toggle}
      className="inline-flex min-h-11 items-center rounded-full border-2 border-line bg-sheet px-4 font-display text-sm font-semibold text-ink aria-pressed:bg-highlight-yellow aria-pressed:on-color focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      Pause headline
    </button>
  );
}
