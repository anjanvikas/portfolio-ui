import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Standard home section: 1200px column with notebook gutters. */
export function HomeSection({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("mx-auto w-full max-w-[1200px] px-6 py-10 md:py-14", className)}>
      {children}
    </section>
  );
}
