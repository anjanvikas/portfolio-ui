import Image from "next/image";
import Link from "next/link";
import type { ProjectCard } from "@/lib/api";
import { isRealAssetUrl } from "@/lib/assets";
import { projectYear, uniqueTags } from "@/lib/projects";
import { cn } from "@/lib/utils";
import { withTilt } from "@/lib/tilt";
import { LIFT_CLASSES, LIFT_FOCUS_CLASSES } from "./parts/motion";
import { PushPin, type PinColor } from "./parts/push-pin";

const TINT = {
  sky: "bg-sticky-sky on-color",
  yellow: "bg-sticky on-color",
  pink: "bg-sticky-pink on-color",
  mint: "bg-sticky-mint on-color",
} as const;

/** Project card pinned to the cork board. Shared by the home teaser and /projects. */
export function PinnedProjectCard({
  project,
  tilt,
  pin,
  tint,
  offset = false,
  priority = false,
}: {
  project: ProjectCard;
  tilt: number;
  pin: PinColor;
  tint: keyof typeof TINT;
  offset?: boolean;
  priority?: boolean;
}) {
  const year = projectYear(project.published_at);
  const tags = uniqueTags(project.tags ?? []);
  return (
    <div className={cn(offset && "md:translate-y-[18px]")}>
      <Link
        href={`/projects/${project.slug}`}
        style={withTilt(tilt)}
        className={cn(
          "relative block rotate-(--tilt) border-[1.5px] border-line bg-sheet p-3.5 pb-5 text-ink shadow-note",
          LIFT_CLASSES,
          LIFT_FOCUS_CLASSES,
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        )}
      >
        <PushPin color={pin} className="absolute -top-3 left-1/2 -translate-x-1/2" />
        <div
          className={cn(
            "relative flex h-[180px] items-center justify-center overflow-hidden border-[1.5px] border-line",
            TINT[tint],
          )}
        >
          {isRealAssetUrl(project.cover_url) ? (
            <>
              <Image
                src={project.cover_url}
                alt=""
                fill
                priority={priority}
                sizes="(min-width: 768px) 360px, 100vw"
                className="object-cover"
              />
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-code-edge" />
            </>
          ) : (
            <span aria-hidden="true" className="font-display text-6xl font-extrabold text-ink/50">
              {project.title.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <span className="mt-3.5 flex items-baseline justify-between gap-2">
          <span className="font-display text-[22px] leading-tight font-bold">
            {project.title}
          </span>
          {year && <span className="font-hand text-[22px] text-pencil">{year}</span>}
        </span>
        <span className="mt-1 line-clamp-2 block text-base leading-normal text-pencil">
          {project.summary}
        </span>
        {tags.length > 0 && (
          <span className="mt-3 flex flex-wrap gap-1.5 font-mono text-xs">
            {tags.slice(0, 3).map((tag) => (
              <span key={tag} className="rounded-full border-[1.5px] border-line px-[9px] py-[3px]">
                {tag}
              </span>
            ))}
          </span>
        )}
      </Link>
    </div>
  );
}
