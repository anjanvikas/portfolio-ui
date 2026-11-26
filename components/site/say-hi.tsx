"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { SAY_HI } from "./nav-links";
import { PILL_HOP_CLASSES } from "./parts/motion";
import { cn } from "@/lib/utils";

export function SayHi() {
  const pathname = usePathname();
  return (
    <Link
      href={SAY_HI.href}
      aria-current={pathname === SAY_HI.href ? "page" : undefined}
      className={cn(
        "inline-flex min-h-11 items-center rounded-full bg-primary px-[18px] py-2.5 text-[17px] font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        PILL_HOP_CLASSES,
      )}
    >
      {SAY_HI.label}
    </Link>
  );
}
