"use client";

import { useCallback, useMemo, useState } from "react";
import type { ProjectCard } from "@/lib/api";
import { ALL_KEY, TAB_TINTS, buildTabs, matchesTab, slotFor } from "@/lib/projects";
import { cn } from "@/lib/utils";
import { PinnedProjectCard } from "../pinned-project-card";
import { StickyNote } from "../parts/sticky-note";
import { BOARD_HINT, EMPTY_BOARD } from "./content";

export function Pinboard({ projects }: { projects: ProjectCard[] }) {
  const tabs = useMemo(() => buildTabs(projects), [projects]);
  const [active, setActive] = useState(ALL_KEY);
  // Right-edge fade while the mobile tab row has more tabs to scroll to.
  const [more, setMore] = useState(false);
  const measure = useCallback((el: HTMLElement | null) => {
    if (el) setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);
  const activeTab = tabs.find((t) => t.key === active) ?? tabs[0];

  // Keep each card's slot (tilt/pin/tint) from the unfiltered list.
  const shown = projects
    .map((project, index) => ({ project, index }))
    .filter(({ project }) => matchesTab(project, activeTab.key));

  const status =
    activeTab.key === ALL_KEY
      ? `Showing ${shown.length} ${shown.length === 1 ? "project" : "projects"}`
      : `Showing ${shown.length} ${shown.length === 1 ? "project" : "projects"} tagged ${activeTab.label}`;

  return (
    <div>
      {tabs.length > 1 && (
        <div
          role="group"
          aria-label="Filter projects by tag"
          ref={measure}
          onScroll={(e) => measure(e.currentTarget)}
          className={cn(
            "relative z-10 -mb-2 flex flex-nowrap gap-2 overflow-x-auto overflow-y-hidden px-6 pt-1 pb-2 sm:flex-wrap sm:overflow-visible",
            more && "max-sm:[mask-image:linear-gradient(to_right,black_calc(100%-40px),transparent)]",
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
              </button>
            );
          })}
        </div>
      )}
      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>
      <div className="paper-cork relative rounded-[18px] border-2 border-line px-5 pt-10 pb-14 md:px-10 md:pt-14 md:pb-20">
        {projects.length === 0 ? (
          <StickyNote tilt={0} lift={false} fastener="pin" className="mx-auto max-w-sm">
            <p className="font-hand text-[26px] leading-snug">{EMPTY_BOARD}</p>
          </StickyNote>
        ) : (
          <>
            <ul className="grid grid-cols-1 gap-x-9 gap-y-11 md:grid-cols-2 lg:grid-cols-3">
              {shown.map(({ project, index }) => {
                const slot = slotFor(index);
                return (
                  <li key={project.slug}>
                    <PinnedProjectCard
                      project={project}
                      tilt={slot.tilt}
                      pin={slot.pin}
                      tint={slot.tint}
                      offset={slot.offset}
                      priority={index < 3}
                    />
                  </li>
                );
              })}
            </ul>
            <p className="mt-10 flex justify-end md:absolute md:right-10 md:bottom-4 md:mt-0">
              <span className="bg-sheet px-3 py-1 font-hand text-[22px] text-ink">
                {BOARD_HINT} →
              </span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
