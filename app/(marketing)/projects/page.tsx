import type { Metadata } from "next";

import { pageMetadata } from "@/lib/og";
import { HomeSection } from "@/components/site/home/section";
import { Highlight } from "@/components/site/parts/highlight";
import { Pinboard } from "@/components/site/projects/pinboard";
import {
  PROJECTS_ASIDE,
  PROJECTS_TITLE_LEAD,
  PROJECTS_TITLE_MARK,
} from "@/components/site/projects/content";
import { fetchProjects } from "@/lib/api";
import { withTilt } from "@/lib/tilt";

// ISR: rebuild this page at most once per 60s (SCRUM-61 AC).
export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "Projects — Anjan Vikas Reddy",
  description:
    "Things I've shipped — developer tools, backend systems, and experiments.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const projects = await fetchProjects(24);

  return (
    <>
      <HomeSection className="pt-8 pb-6 md:pt-14 md:pb-6">
        <p
          style={withTilt(-2)}
          className="inline-block rotate-(--tilt) font-hand text-[22px] text-pencil md:text-[28px]"
        >
          {PROJECTS_ASIDE}
        </p>
        <h1 className="mt-2 font-display text-[40px] leading-[1.05] font-extrabold tracking-tight text-ink md:text-[72px]">
          {PROJECTS_TITLE_LEAD}{" "}
          <Highlight color="sky">{PROJECTS_TITLE_MARK}</Highlight>
        </h1>
      </HomeSection>
      <section className="mx-auto w-full max-w-[1200px] px-6 pb-20">
        <Pinboard projects={projects} />
      </section>
    </>
  );
}
