"use client";

import { useEffect, useId, useRef, useState } from "react";

import { useTheme } from "./theme-provider";

function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

// Renders a Mermaid diagram client-side on graph paper. mermaid.js needs the DOM
// to lay out SVGs, so this island lazy-loads the library on mount and injects the
// rendered SVG in place. Colours are read from the notebook CSS vars at render
// time so no hex lives here. The box reserves a min-height so the text column
// above it never moves while the diagram renders.
export function Mermaid({ chart }: { chart: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const boxRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [error, setError] = useState(false);
  // Only fetch the (large) mermaid chunk once the diagram is near the viewport,
  // so it never competes with LCP/TBT on load (SCRUM-112 Lighthouse).
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: "base",
          securityLevel: "strict",
          themeVariables: {
            background: "transparent",
            primaryColor: cssVar("--sheet"),
            primaryBorderColor: cssVar("--line"),
            primaryTextColor: cssVar("--ink"),
            lineColor: cssVar("--line-strong"),
            fontFamily: "Outfit, system-ui, sans-serif",
          },
        });
        // Fresh id per theme so a re-render never collides with the prior SVG.
        const { svg } = await mermaid.render(`mermaid-${id}-${theme}`, chart);
        if (!cancelled && ref.current) {
          ref.current.innerHTML = svg;
        }
      } catch {
        if (!cancelled) setError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [chart, id, near, theme]);

  if (error) {
    // Fall back to the raw source rather than an empty box.
    return (
      <pre className="mt-(--md-top) mb-(--rule) overflow-x-auto rounded-[6px] border-[1.5px] border-line bg-sheet p-4 font-mono text-sm text-ink">
        {chart}
      </pre>
    );
  }

  return (
    <div
      ref={boxRef}
      className="paper-graph mt-(--md-top) mb-(--rule) min-h-[180px] rounded-[6px] border-[1.5px] border-line p-4 md:p-5"
    >
      <div
        ref={ref}
        className="flex justify-center overflow-x-auto [&_svg]:h-auto [&_svg]:max-w-full"
        role="img"
        aria-label="Diagram"
      />
    </div>
  );
}
