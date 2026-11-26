"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { ACTIVE_BG, NAV_LINKS, isActive } from "./nav-links";
import { PILL_HOP_CLASSES } from "./parts/motion";

export function NavTabs({
  variant,
  onNavigate,
}: {
  variant: "strip" | "drawer";
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const drawer = variant === "drawer";

  return (
    <ul className={cn("flex", drawer ? "flex-col gap-2" : "items-center gap-1")}>
      {NAV_LINKS.map((link) => {
        const active = isActive(link.href, pathname);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-full font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                drawer
                  ? "block min-h-11 w-full px-5 py-3 text-lg"
                  : cn("px-4 py-2.5 text-[17px]", PILL_HOP_CLASSES),
                active && ACTIVE_BG[link.highlight],
              )}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
