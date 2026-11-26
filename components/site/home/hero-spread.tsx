import { Download } from "lucide-react";
import type { HomeContent, Profile } from "@/lib/api";
import { isRealAssetUrl } from "@/lib/assets";
import { DoodleArrow } from "../parts/doodles";
import { PillButton } from "../parts/pill-button";
import { Polaroid } from "../parts/polaroid";
import { StickyNote } from "../parts/sticky-note";
import { HEADLINE_SR_TEXT, HEADLINE_WORDS } from "./content";
import { CyclingWord, HeadlineHint, HeadlinePause, HeadlineScope } from "./cycling-word";

const SOCIALS = [
  { key: "github", label: "GitHub" },
  { key: "linkedin", label: "LinkedIn" },
] as const;

// The open-notebook spread. AC1: name, role, CV and social links are never in a
// rotated element and never in hand-written type.
export function HeroSpread({
  profile,
  home,
}: {
  profile: Profile;
  home: Pick<HomeContent, "open_to_roles" | "open_to_roles_label" | "hero">;
}) {
  const socials = SOCIALS.flatMap(({ key, label }) => {
    const link = profile.social_links.find((l) => l.name.toLowerCase() === key);
    return link ? [{ label, url: link.url }] : [];
  });

  return (
    <section
      id="top"
      className="mx-auto w-full max-w-[1200px] px-6 pt-8 pb-6 md:pt-14 md:pb-10"
    >
      <div className="flex flex-col overflow-hidden rounded-[18px] border-2 border-line bg-sheet shadow-paper md:flex-row">
        {/* left page: ruled */}
        <HeadlineScope
          count={HEADLINE_WORDS.length}
          className="paper-ruled paper-margin relative flex min-w-0 flex-col items-start [--paper-margin-x:24px] [--rule:40px] pt-8 pr-4 pb-9 pl-11 md:flex-[999_1_520px] md:[--paper-margin-x:64px] md:pt-12 md:pr-12 md:pb-14 md:pl-[88px]"
        >
          {home.open_to_roles && (
            <p className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-dashed border-line bg-sheet px-3.5 py-1.5 text-base font-medium text-ink">
              <span aria-hidden="true" className="size-[9px] rounded-full bg-pin-green" />
              {home.open_to_roles_label}
            </p>
          )}

          <div className="mt-5 md:mt-7">
            <p className="flex flex-wrap items-baseline gap-x-2 text-ink">
              <span className="font-hand text-[26px] text-pencil md:text-[30px]">
                {home.hero.greeting}
              </span>
              <span className="font-display text-2xl font-bold md:text-3xl">
                {profile.name}
              </span>
            </p>
            <p className="mt-0.5 font-display text-lg text-ink">{profile.headline}</p>
          </div>

          <CyclingWord
            words={HEADLINE_WORDS}
            srText={HEADLINE_SR_TEXT}
            className="mt-3 max-w-full font-display text-[34px] leading-[1.05] break-words font-extrabold tracking-[-0.02em] text-ink md:mt-2 md:text-[72px] md:leading-[1.02]"
          />

          <div className="order-4 mt-6 flex flex-wrap items-center gap-3.5 md:order-5 md:mt-9">
            {profile.resume_url && (
              <PillButton variant="primary" size="lg" href={profile.resume_url} external className="gap-2.5">
                Download CV
                <Download aria-hidden="true" strokeWidth={2.4} className="size-[18px]" />
              </PillButton>
            )}
            {socials.map((s) => (
              <PillButton key={s.label} variant="secondary" size="lg" href={s.url} external>
                {s.label}
              </PillButton>
            ))}
          </div>

          <p className="order-5 mt-5 max-w-[520px] md:order-4 text-base leading-relaxed text-pencil md:mt-7 md:text-xl md:leading-[1.6]">
            {profile.bio}
          </p>

          <div className="order-6 mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 md:mt-5">
            <HeadlineHint>{"↑ " + home.hero.hint}</HeadlineHint>
            <HeadlinePause />
          </div>
        </HeadlineScope>

        {/* spine */}
        <div
          aria-hidden="true"
          className="hidden w-[18px] shrink-0 border-x-[1.5px] border-ink/15 bg-[linear-gradient(90deg,color-mix(in_oklab,var(--color-ink)_10%,transparent),color-mix(in_oklab,var(--color-ink)_2%,transparent)_40%,color-mix(in_oklab,var(--color-ink)_10%,transparent))] md:block"
        />

        {/* right page: graph, polaroid + sticky */}
        <div className="paper-graph relative flex min-w-0 flex-col items-center px-6 py-10 md:min-h-[520px] md:flex-[1_1_380px] md:px-10 md:pt-12 md:pb-14">
          <Polaroid
            src={isRealAssetUrl(profile.avatar_url) ? profile.avatar_url : undefined}
            alt={profile.name}
            caption={home.hero.caption}
            tilt={3}
            tape="sky"
            priority
            sizes="300px"
            className="mt-2"
          />
          <StickyNote
            color="yellow"
            tilt={-3}
            className="mt-8 w-[200px] px-[18px] pt-[18px] pb-[22px] md:absolute md:right-[26px] md:bottom-[34px] md:mt-0"
          >
            <p className="font-hand text-2xl leading-[1.15]">
              {home.hero.note} ✎
            </p>
          </StickyNote>
          <div aria-hidden="true" className="absolute bottom-[60px] left-6 hidden md:block">
            <DoodleArrow size={120} />
          </div>
        </div>
      </div>
    </section>
  );
}
