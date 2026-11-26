import type { ReactNode } from "react";

import { CopyButton } from "@/components/site/copy-button";
import { Tape } from "@/components/site/parts/tape";

// A taped-in printout. Stays a dark sheet in dark mode too (bg-code/text-code-ink
// are literal palette tokens; SCRUM-114 keeps it that way). Server component: the
// highlighted `children` come pre-rendered from rehype-highlight; only the copy
// button is a client island. The figure itself is never rotated (AC2: the text
// column does not tilt); only the decorative tape strips are angled, outside the
// text. Horizontal overflow scrolls inside the <pre>, never the page.
export function CodeBlock({
  language,
  raw,
  children,
}: {
  language: string;
  raw: string;
  children: ReactNode;
}) {
  return (
    <figure className="relative mx-0 mt-(--md-top) mb-(--rule) rounded-[4px] border-[1.5px] border-code-edge bg-code px-[26px] pt-7 pb-[22px] text-code-ink">
      <Tape color="sky" tilt={-3} className="absolute -top-3.5 left-10" />
      <Tape color="pink" tilt={3} className="absolute -top-3 right-12" />
      <pre className="overflow-x-auto font-mono text-[15px] leading-[26px]">{children}</pre>
      <figcaption className="mt-2.5 flex items-center justify-between gap-3">
        <span className="font-hand text-xl text-[var(--code-keyword)]">
          {language || "code"}
        </span>
        <CopyButton text={raw} />
      </figcaption>
    </figure>
  );
}
