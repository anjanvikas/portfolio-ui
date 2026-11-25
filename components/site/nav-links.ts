import type { HighlightColor } from "./parts/highlight";

export type NavLink = {
  label: string;
  href: string;
  highlight: HighlightColor;
};

export const NAV_LINKS: readonly NavLink[] = [
  { label: "Work", href: "/projects", highlight: "sky" },
  { label: "Writing", href: "/blog", highlight: "yellow" },
  { label: "About", href: "/about", highlight: "mint" },
];

export const SAY_HI = { label: "Say hi", href: "/contact" } as const;

// Full class strings so Tailwind can see them.
export const ACTIVE_BG: Record<HighlightColor, string> = {
  yellow: "bg-highlight-yellow",
  sky: "bg-highlight-sky",
  pink: "bg-highlight-pink",
  mint: "bg-highlight-mint",
};

export function isActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
