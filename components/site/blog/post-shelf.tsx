"use client";

import { useCallback, useMemo, useState } from "react";
import type { PostCard } from "@/lib/api";
import { ALL_KEY, TAB_TINTS, buildTabs, matchesTab } from "@/lib/projects";
import { cn } from "@/lib/utils";
import { StickyNote } from "../parts/sticky-note";
import { EMPTY_POSTS, EMPTY_TAG, FILTER_LABEL } from "./content";
import { PostIndexCard } from "./post-index-card";

// Divider-tab tag filter plus the newest-first list of index cards. Same tab
// pattern as the projects pinboard; filtering is client-side, no refetch.
export function PostShelf({ posts }: { posts: PostCard[] }) {
  const tabs = useMemo(() => buildTabs(posts), [posts]);
  const [active, setActive] = useState(ALL_KEY);
  const [more, setMore] = useState(false);
  const measure = useCallback((el: HTMLElement | null) => {
    if (el) setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);
  const activeTab = tabs.find((t) => t.key === active) ?? tabs[0];

  // Keep each card's number from the unfiltered list.
  const shown = posts
    .map((post, index) => ({ post, index }))
    .filter(({ post }) => matchesTab(post, activeTab.key));

  const noun = shown.length === 1 ? "post" : "posts";
  const status =
    activeTab.key === ALL_KEY
      ? `Showing ${shown.length} ${noun}`
      : `Showing ${shown.length} ${noun} tagged ${activeTab.label}`;

  return (
    <div>
      {tabs.length > 1 && (
        <div
          role="group"
          aria-label={FILTER_LABEL}
          ref={measure}
          onScroll={(e) => measure(e.currentTarget)}
          className={cn(
            "flex flex-nowrap gap-2 overflow-x-auto overflow-y-hidden pt-1 pb-2",
            more && "[mask-image:linear-gradient(to_right,black_calc(100%-40px),transparent)]",
          )}
        >
          {tabs.map((tab, i) => {
            const on = tab.key === activeTab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(tab.key)}
                className={cn(
                  "min-h-12 shrink-0 rounded-t-[14px] border-2 border-b-0 border-line px-5 font-display text-lg font-bold text-ink",
                  "transition-[translate] duration-hop ease-spring motion-safe:hover:-translate-y-1",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                  on ? cn(TAB_TINTS[i % TAB_TINTS.length], "translate-y-0.5") : "translate-y-2 bg-paper",
                )}
              >
                {tab.label}
                <span className="font-mono text-xs font-normal text-pencil"> · {tab.count}</span>
              </button>
            );
          })}
        </div>
      )}
      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>
      {shown.length === 0 ? (
        <StickyNote tilt={0} lift={false} fastener="tape" className="mx-auto mt-8 max-w-sm">
          <p className="font-hand text-[26px] leading-snug">
            {posts.length === 0 ? EMPTY_POSTS : EMPTY_TAG}
          </p>
        </StickyNote>
      ) : (
        <ol className="mt-6 flex flex-col gap-[18px]">
          {shown.map(({ post, index }) => (
            <li key={post.slug}>
              <PostIndexCard post={post} number={String(index + 1).padStart(2, "0")} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
