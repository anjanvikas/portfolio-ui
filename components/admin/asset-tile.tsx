import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

// Untilted polaroid frame for the contact sheet (image picker + asset
// library). Plain spans so it is valid inside a <button>. `interactive` adds
// the hover lift (feedback only: shadow, no transform).
export function AssetTileFrame({
  children,
  interactive = false,
}: {
  children: ReactNode;
  interactive?: boolean;
}) {
  return (
    <span
      className={cn(
        "block border border-ink/15 bg-sheet p-2 pb-4 shadow-paper transition-shadow",
        interactive && "hover:shadow-lift",
      )}
    >
      {children}
    </span>
  );
}
