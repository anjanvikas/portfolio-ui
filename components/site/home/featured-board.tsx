import type { ProjectCard } from "@/lib/api";
import { cn } from "@/lib/utils";
import { HighlightHeading } from "../parts/highlight";
import { PillButton } from "../parts/pill-button";
import { PinnedProjectCard } from "../pinned-project-card";
import { HomeSection } from "./section";

const SLOTS = [
  { tilt: -3, pin: "red", tint: "sky" },
  { tilt: 2, pin: "blue", tint: "yellow", offset: true },
  { tilt: -1.5, pin: "green", tint: "pink" },
] as const;

const COLS: Record<number, string> = {
  1: "mx-auto max-w-sm",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
};

// Renders nothing when there are no featured projects.
export function FeaturedBoard({ projects }: { projects: ProjectCard[] }) {
  if (projects.length === 0) return null;
  return (
    <HomeSection className="md:pt-[72px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <HighlightHeading color="sky">Things I&rsquo;ve built</HighlightHeading>
          <p className="mt-2.5 font-hand text-[26px] text-pencil">pulled straight off my desk ↓</p>
        </div>
        <PillButton variant="secondary" href="/projects">
          See the whole board →
        </PillButton>
      </div>
      <div className="paper-cork mt-8 rounded-[18px] border-2 border-line px-5 pt-10 pb-12 md:mt-11 md:px-8">
        <ul
          className={cn(
            "grid grid-cols-1 gap-8",
            COLS[Math.min(projects.length, 3)],
          )}
        >
          {projects.slice(0, 3).map((project, i) => {
            const slot = SLOTS[i];
            return (
              <li key={project.slug}>
                <PinnedProjectCard
                  project={project}
                  tilt={slot.tilt}
                  pin={slot.pin}
                  tint={slot.tint}
                  offset={"offset" in slot}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </HomeSection>
  );
}
