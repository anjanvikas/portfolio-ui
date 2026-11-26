import type { ProjectDetail } from "@/lib/api";
import { httpUrl, projectYear, uniqueTags } from "@/lib/projects";
import { cn } from "@/lib/utils";
import { IndexCard } from "../parts/index-card";
import { PillButton } from "../parts/pill-button";
import { CARD_META_PREFIX } from "./content";

export function ProjectIndexCard({
  project,
  hasCaseStudy,
}: {
  project: ProjectDetail;
  hasCaseStudy: boolean;
}) {
  const year = projectYear(project.published_at);
  const tags = uniqueTags(project.tags);
  const tagline = project.tagline.trim();
  // Summary falls back to the tagline; the tagline line shows only when it adds something.
  const summary = project.summary.trim() || tagline;
  const showTagline = tagline !== "" && tagline.toLowerCase() !== summary.toLowerCase();
  const repoUrl = httpUrl(project.repo_url);
  const liveUrl = httpUrl(project.live_url);
  const hasLinks = hasCaseStudy || repoUrl || liveUrl;

  return (
    <IndexCard
      as="article"
      margin
      rule={36}
      tilt={-1}
      lift={false}
      tape="yellow"
      className="mx-auto max-w-[860px] py-9 pr-6 [--card-margin:28px] motion-safe:animate-pop sm:[--card-margin:76px] md:py-11 md:pr-12"
    >
      <p className="font-mono text-[13px] text-pencil">
        {CARD_META_PREFIX}
        {year && (
          <>
            {" · "}
            <time dateTime={project.published_at}>{year}</time>
          </>
        )}
      </p>
      <h1 className="font-display text-[32px] leading-[calc(var(--rule)*2)] font-extrabold md:text-[42px]">
        {project.title}
      </h1>
      {showTagline && (
        <p className="font-display text-lg leading-(--rule) text-pencil">{tagline}</p>
      )}
      {summary && (
        <p className={cn("font-body text-[19px] leading-(--rule)", showTagline && "mt-(--rule)")}>
          {summary}
        </p>
      )}
      {tags.length > 0 && (
        <ul className="mt-(--rule) flex flex-wrap gap-x-1.5 font-mono text-xs leading-none">
          {tags.map((tag) => (
            <li
              key={tag}
              className="my-1 flex h-[calc(var(--rule)-8px)] items-center rounded-full border-[1.5px] border-line px-2.5"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}
      {hasLinks && (
        <div className="mt-(--rule) flex flex-wrap gap-x-3 leading-normal">
          {hasCaseStudy && (
            <div className="flex h-[calc(var(--rule)*2)] items-center"><PillButton variant="primary" href="#case-study">
              Read the case study
            </PillButton></div>
          )}
          {repoUrl && (
            <div className="flex h-[calc(var(--rule)*2)] items-center"><PillButton variant="secondary" external href={repoUrl}>
              Repo<span className="sr-only"> (opens in a new tab)</span>
            </PillButton></div>
          )}
          {liveUrl && (
            <div className="flex h-[calc(var(--rule)*2)] items-center"><PillButton variant="secondary" external href={liveUrl}>
              Live site<span className="sr-only"> (opens in a new tab)</span>
            </PillButton></div>
          )}
        </div>
      )}
    </IndexCard>
  );
}
