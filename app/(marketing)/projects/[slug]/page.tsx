import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { pageMetadata } from "@/lib/og";
import { Markdown } from "@/components/site/markdown/markdown";
import { Polaroid } from "@/components/site/parts/polaroid";
import { BACK_LABEL } from "@/components/site/projects/content";
import { ProjectIndexCard } from "@/components/site/projects/project-index-card";
import { fetchProject, fetchProjects } from "@/lib/api";
import { isRealAssetUrl } from "@/lib/assets";

// ISR: rebuild each detail page at most once per 60s (SCRUM-61 AC).
export const revalidate = 60;

// Pre-render a static page per published project at build time. Slugs added
// later are rendered on first request, then cached per `revalidate`.
export async function generateStaticParams() {
  const projects = await fetchProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  props: PageProps<"/projects/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const project = await fetchProject(slug);
  if (!project) return { title: "Project not found" };
  return pageMetadata({
    title: `${project.title} — Anjan Vikas Reddy`,
    description: project.summary || project.tagline,
    path: `/projects/${project.slug}`,
  });
}

export default async function ProjectDetailPage(
  props: PageProps<"/projects/[slug]">,
) {
  const { slug } = await props.params;
  const project = await fetchProject(slug);
  if (!project) notFound();

  const hasCaseStudy = [
    project.body_overview,
    project.body_why_built,
    project.body_learning,
  ].some((b) => b.trim());

  return (
    <>
      <div className="mx-auto w-full max-w-[1200px] px-6 pt-8">
        <Link
          href="/projects"
          className="font-display text-base text-pencil hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          &larr; {BACK_LABEL}
        </Link>
      </div>

      <div className="mx-auto w-full max-w-[1200px] px-6 pt-8 md:pt-12">
        <ProjectIndexCard project={project} hasCaseStudy={hasCaseStudy} />
      </div>

      {isRealAssetUrl(project.cover_url) && (
        <div className="mx-auto flex w-full max-w-[1200px] justify-center px-6 pt-12">
          <Polaroid
            src={project.cover_url}
            alt={project.title}
            width={560}
            aspect="landscape"
            tilt={2}
            tape
            lift={false}
            sizes="(min-width: 640px) 560px, 100vw"
          />
        </div>
      )}

      {hasCaseStudy && (
        <section
          id="case-study"
          className="mx-auto w-full max-w-[1200px] scroll-mt-6 px-6 pt-12 pb-20"
        >
          <div className="mx-auto max-w-[760px] rounded-[6px] border-[1.5px] border-line bg-sheet px-6 py-10 shadow-paper md:px-12 md:py-14">
            <Markdown density="compact" body={project.body_overview} />
            <Markdown density="compact" body={project.body_why_built} />
            <Markdown density="compact" body={project.body_learning} />
          </div>
        </section>
      )}
    </>
  );
}
