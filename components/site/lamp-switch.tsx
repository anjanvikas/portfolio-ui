"use client";

import { cn } from "@/lib/utils";
import { useTheme } from "./theme-provider";

// Desk-lamp dark-mode switch (SCRUM-114). A native button, so Enter and Space
// work and the global focus ring applies. The label is static; aria-pressed
// carries the state. The bulb fill comes from --lamp-fill (CSS), so the icon is
// right from first paint without theme-aware markup.
export function LampSwitch({
  variant = "icon",
  className,
}: {
  variant?: "icon" | "labelled";
  className?: string;
}) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";

  return (
    <button
      type="button"
      aria-pressed={dark}
      aria-label={variant === "icon" ? "Dark mode" : undefined}
      title={dark ? "Dark mode is on" : "Dark mode is off"}
      onClick={toggle}
      className={cn(
        "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border-2 border-line bg-sheet text-ink",
        "motion-safe:hover:-translate-y-[3px] motion-safe:hover:-rotate-2 transition-transform duration-hop ease-spring",
        variant === "labelled" ? "px-4" : "w-11",
        className,
      )}
    >
      <svg
        aria-hidden="true"
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M6 28h12M12 28V17M12 17l8-9M8 9l8-5 6 8-8 5z"
          style={{ fill: "var(--lamp-fill)" }}
        />
        <path d="M22 14l4 4M24 10l5 1M19 18l1 5" />
      </svg>
      {variant === "labelled" && (
        <>
          {/* Accessible name stays "Dark mode"; aria-pressed carries the state.
              The visible On/Off chip is decorative so sighted users see it too. */}
          <span className="font-display text-sm font-medium">Dark mode</span>
          <span
            aria-hidden="true"
            className="rounded-full border border-line-strong px-2 py-0.5 font-mono text-xs"
          >
            {dark ? "On" : "Off"}
          </span>
        </>
      )}
    </button>
  );
}
