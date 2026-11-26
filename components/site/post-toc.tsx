"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { withTilt } from "@/lib/tilt";
import { TOC_LABEL } from "@/components/site/blog/content";
import { Highlight } from "@/components/site/parts/highlight";
import { Tape } from "@/components/site/parts/tape";

type Heading = { id: string; text: string };

// Minimum width at which the aside sits beside the sheet (620 + 40 gap + 260,
// plus the 2 x 24px page padding). Below it the aside wraps under the sheet and
// the TOC moves above it as a collapsed <details>.
export const ASIDE_QUERY = "(min-width: 980px)";

function subscribeWide(cb: () => void) {
  const mq = window.matchMedia(ASIDE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const wideNow = () => window.matchMedia(ASIDE_QUERY).matches;

// Scrollspy: the active heading is the last one whose top has passed the
// reading line (a class swap, no scroll-linked animation). Computed from
// positions on scroll, so jump scrolls and resizes never leave it stale. Only
// runs while the aside is beside the sheet, and follows the media query live.
function useActiveHeading(headings: Heading[]) {
  const wide = useSyncExternalStore(subscribeWide, wideNow, () => false);
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");
  useEffect(() => {
    if (headings.length === 0 || !wide) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let current = headings[0].id;
      if (atBottom) current = headings[headings.length - 1].id;
      else {
        for (const h of headings) {
          const el = document.getElementById(h.id);
          if (el && el.getBoundingClientRect().top <= 120) current = h.id;
        }
      }
      setActiveId(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [headings, wide]);
  return activeId;
}

// Index card beside the page: Caveat heading, H2 list, scrollspy highlight on
// the section in view (a class swap, no scroll-linked motion). Hidden below the
// aside breakpoint; PostTocMobile covers it. Needs at least two headings.
export function PostToc({ headings }: { headings: Heading[] }) {
  const activeId = useActiveHeading(headings);
  const listRef = useRef<HTMLOListElement>(null);

  // Keep the active item visible inside a long, internally scrolling list.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !item) return;
    const top = item.offsetTop;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + item.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = top + item.offsetHeight - list.clientHeight;
  }, [activeId]);

  if (headings.length < 2) return null;

  return (
    <nav
      aria-label="On this page"
      style={withTilt(-1.5)}
      className="relative hidden rotate-(--tilt) rounded-[6px] border-2 border-line bg-sheet px-6 pt-[26px] pb-[22px] min-[980px]:block"
    >
      <Tape color="mint" tilt={3} className="absolute -top-3.5 left-1/2 -ml-[45px] w-[90px]" />
      <p className="mb-2.5 font-hand text-[28px] leading-none">{TOC_LABEL}</p>
      <ol
        ref={listRef}
        className="relative flex max-h-[38vh] list-decimal flex-col gap-2.5 overflow-y-auto pl-[30px] text-base"
      >
        {headings.map((h) => {
          const active = h.id === activeId;
          return (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                aria-current={active ? "location" : undefined}
                className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                {active ? <Highlight color="yellow" className="px-1">{h.text}</Highlight> : h.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// Collapsed "on this page" card above the sheet for narrow screens; plain links,
// no scrollspy. Keeps the h1 near the top of the first screen.
export function PostTocMobile({ headings }: { headings: Heading[] }) {
  if (headings.length < 2) return null;
  return (
    <details className="group rounded-[6px] border-2 border-line bg-sheet px-4 min-[980px]:hidden">
      <summary className="flex min-h-11 cursor-pointer items-center justify-between font-hand text-[26px] leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
        {TOC_LABEL}
        <span aria-hidden className="font-mono text-sm group-open:rotate-180">
          v
        </span>
      </summary>
      <nav aria-label="On this page">
        <ol className="flex list-decimal flex-col gap-2 pt-1 pb-4 pl-[22px] text-base">
          {headings.map((h) => (
            <li key={h.id}>
              <a href={`#${h.id}`}>{h.text}</a>
            </li>
          ))}
        </ol>
      </nav>
    </details>
  );
}
