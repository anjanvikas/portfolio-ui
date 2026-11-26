import { Download } from "lucide-react";

import type { Experience, Profile } from "@/lib/api";
import { isRealAssetUrl } from "@/lib/assets";
import { safeHref } from "@/lib/links";

import { ExperienceTimeline } from "../experience-timeline";
import { Markdown } from "../markdown/markdown";
import { DrawOnView } from "../parts/draw-on-view";
import { Highlight, HighlightHeading } from "../parts/highlight";
import { PillButton } from "../parts/pill-button";
import { Polaroid } from "../parts/polaroid";
import {
  ABOUT_EYEBROW,
  EXPERIENCE_HEADING,
  EXPERIENCE_HEADING_COLOR,
  NOW_LINE,
  POLAROID_CAPTION,
  RETURN_TO_LABEL,
} from "./content";

// The inside cover (SCRUM-111): left page is plain sheet, right page is the
// ruled diary. Text never tilts; only the polaroid, tape and doodle do.
export function InsideCover({
  profile,
  experience,
}: {
  profile: Profile;
  experience: Experience[];
}) {
  const name = profile.name.replace(/\.+$/, "").trim() || "About";
  const [first, ...rest] = name.split(" ");
  const resume = safeHref(profile.resume_url);
  const mail = profile.email ? safeHref(`mailto:${profile.email}`) : "";
  const hasReturn = Boolean(profile.location || mail);
  const hasDiary = experience.length > 0;

  return (
    <div className="flex flex-col overflow-hidden rounded-[18px] border-2 border-line bg-sheet shadow-paper md:flex-row">
      {/* left page: plain sheet */}
      <div className="relative min-w-0 px-5 pt-8 pb-10 md:flex-1 md:px-12 md:pt-12 md:pb-14">
        <p className="font-mono text-[13px] tracking-[0.08em] text-pencil uppercase">
          {ABOUT_EYEBROW}
        </p>
        <h1 className="mt-3.5 font-display text-[46px] leading-[1.02] font-extrabold tracking-[-0.02em] text-ink md:text-[72px]">
          <Highlight className="-ml-2.5">{first}</Highlight>
          {rest.length > 0 ? ` ${rest.join(" ")}` : ""}.
        </h1>

        {hasReturn && (
          <div className="mt-[22px] inline-block max-w-full rounded-md border-[1.5px] border-dashed border-line bg-sheet px-[18px] py-3">
            <p className="font-hand text-[26px] leading-[1.1] text-ink">
              {RETURN_TO_LABEL}
            </p>
            <p className="mt-1 font-mono text-sm leading-[1.6] break-words text-pencil">
              {profile.location}
              {profile.location && mail ? <br /> : null}
              {mail ? (
                <a
                  href={mail}
                  className="text-ink underline decoration-highlight-sky decoration-2 underline-offset-4 [text-decoration-style:wavy] hover:text-ink"
                >
                  {profile.email}
                </a>
              ) : null}
            </p>
          </div>
        )}

        <Polaroid
          src={isRealAssetUrl(profile.avatar_url) ? profile.avatar_url : undefined}
          alt={profile.name}
          caption={POLAROID_CAPTION}
          width={260}
          tilt={-2}
          tape="sky"
          priority
          sizes="260px"
          className="mt-11 ml-3 max-sm:w-[220px]!"
        />

        <p className="mt-10 font-display text-2xl leading-[1.3] font-semibold text-ink">
          {profile.headline}
        </p>
        <div className="mt-3.5 max-w-[520px]">
          <Markdown density="compact" body={profile.bio} />
        </div>

        <div className="relative mt-[30px] pl-[62px]">
          {/* the canvas arrow (rises to the right): draws in on view, static under reduced motion */}
          <DrawOnView className="absolute top-0.5 left-0">
            <svg
              aria-hidden="true"
              focusable="false"
              width="52"
              height="40"
              viewBox="0 0 52 40"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="block -rotate-3 text-ink"
            >
              <path pathLength={1} d="M4 30 C 14 8, 30 6, 46 16" />
              <path pathLength={1} d="M36 8 L 46 16 L 34 22" />
            </svg>
          </DrawOnView>
          <p className="font-hand text-[28px] leading-[1.15] text-ink-body">
            {NOW_LINE}
          </p>
        </div>

        {resume && (
          <div className="mt-[34px]">
            <PillButton variant="primary" size="lg" href={resume} external className="gap-2.5">
              Download CV
              <Download aria-hidden="true" strokeWidth={2.4} className="size-[18px]" />
            </PillButton>
          </div>
        )}
      </div>

      {hasDiary && (
        <>
          {/* spine */}
          <div
            aria-hidden="true"
            className="hidden w-[18px] shrink-0 border-x-[1.5px] border-ink/15 bg-[linear-gradient(90deg,color-mix(in_oklab,var(--color-ink)_10%,transparent),color-mix(in_oklab,var(--color-ink)_2%,transparent)_40%,color-mix(in_oklab,var(--color-ink)_10%,transparent))] md:block"
          />

          {/* right page: ruled diary. content starts on a rule boundary */}
          <div className="paper-ruled paper-margin relative min-w-0 overflow-clip border-t-[1.5px] border-ink/15 pt-[calc(var(--rule)*2)] pr-5 pb-[calc(var(--rule)*2)] pl-[52px] [--paper-margin-x:34px] [--rule:32px] md:flex-1 md:border-t-0 md:pr-12 md:pl-[104px] md:[--paper-margin-x:72px] md:[--rule:36px]">
            <HighlightHeading
              color={EXPERIENCE_HEADING_COLOR}
              className="-ml-2.5 text-[26px] leading-(--rule) md:text-4xl"
            >
              {EXPERIENCE_HEADING}
            </HighlightHeading>
            <div className="mt-(--rule)">
              <ExperienceTimeline entries={experience} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
