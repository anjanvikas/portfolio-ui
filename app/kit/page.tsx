import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { LampSwitch } from "@/components/site/lamp-switch";
import { PillButton } from "@/components/site/parts/pill-button";
import { Highlight, HighlightHeading } from "@/components/site/parts/highlight";
import { StickyNote } from "@/components/site/parts/sticky-note";
import { Tape } from "@/components/site/parts/tape";
import { PushPin } from "@/components/site/parts/push-pin";
import { Sticker } from "@/components/site/parts/sticker";
import { Polaroid } from "@/components/site/parts/polaroid";
import { IndexCard } from "@/components/site/parts/index-card";
import {
  DoodleArrow,
  DoodleCircle,
  DoodleSparkle,
  DoodleStar,
  DoodleUnderline,
} from "@/components/site/parts/doodles";

export const metadata = {
  title: "Parts box",
  robots: { index: false, follow: false },
};

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mt-16">
      <h2 id={id} className="font-display text-2xl font-bold text-ink">
        {title}
      </h2>
      <div className="mt-6 flex flex-wrap items-start gap-x-10 gap-y-12">
        {children}
      </div>
    </section>
  );
}

function Label({ children }: { children: ReactNode }) {
  return (
    <p className="mb-3 font-mono text-xs text-pencil">{children}</p>
  );
}

const COLORS4 = ["yellow", "sky", "pink", "mint"] as const;

export default function KitPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="min-h-screen paper-dots p-8 md:p-16">
      <div className="flex items-start justify-between gap-4">
        <p className="font-hand text-[26px] text-pencil">the parts box</p>
        <LampSwitch variant="labelled" />
      </div>
      <h1 className="font-display text-5xl font-extrabold text-ink">
        Notebook parts
      </h1>

      <Section id="pill" title="1. Pill button">
        <div>
          <Label>primary md / lg</Label>
          <div className="flex flex-wrap gap-4">
            <PillButton>Primary pill</PillButton>
            <PillButton size="lg">Primary large</PillButton>
          </div>
        </div>
        <div>
          <Label>secondary md / lg</Label>
          <div className="flex flex-wrap gap-4">
            <PillButton variant="secondary">Secondary pill</PillButton>
            <PillButton variant="secondary" size="lg">
              Secondary large
            </PillButton>
          </div>
        </div>
        <div>
          <Label>highlight (footer)</Label>
          <div className="flex flex-wrap gap-4">
            <PillButton variant="highlight">Write to me</PillButton>
          </div>
        </div>
        <div>
          <Label>link / external link (hover to hop)</Label>
          <div className="flex flex-wrap gap-4">
            <PillButton href="/kit">Internal link</PillButton>
            <PillButton href="https://example.com" external variant="secondary">
              External link
            </PillButton>
          </div>
        </div>
      </Section>

      <Section id="highlight" title="2. Highlighter heading">
        {COLORS4.map((c) => (
          <div key={c}>
            <Label>{c}</Label>
            <HighlightHeading as="h3" color={c} className="text-3xl">
              Highlighted heading
            </HighlightHeading>
          </div>
        ))}
        <div className="max-w-xs">
          <Label>wrapped: one swipe per line</Label>
          <HighlightHeading as="h3" color="pink" className="text-3xl">
            A heading long enough to wrap onto lines
          </HighlightHeading>
        </div>
        <div>
          <Label>inline Highlight</Label>
          <p className="font-body text-xl text-ink-body">
            Some prose with a <Highlight color="sky">highlighted phrase</Highlight>{" "}
            inside.
          </p>
        </div>
      </Section>

      <Section id="tape" title="3. Tape">
        {COLORS4.map((c) => (
          <div key={c}>
            <Label>{c}</Label>
            <Tape color={c} />
          </div>
        ))}
        {(["sm", "md", "lg"] as const).map((s) => (
          <div key={s}>
            <Label>size {s}</Label>
            <Tape size={s} />
          </div>
        ))}
        {[-3, 0, 3].map((t) => (
          <div key={t}>
            <Label>tilt={t}</Label>
            <Tape tilt={t} />
          </div>
        ))}
        <div>
          <Label>tilt={"{8}"} → clamped to 3°</Label>
          <Tape tilt={8} />
        </div>
      </Section>

      <Section id="pin" title="4. Push-pin">
        {(["red", "blue", "green", "yellow"] as const).map((c) => (
          <div key={c}>
            <Label>{c}</Label>
            <PushPin color={c} />
          </div>
        ))}
        <div>
          <Label>sm</Label>
          <PushPin size="sm" />
        </div>
      </Section>

      <Section id="sticky" title="5. Sticky note">
        {COLORS4.map((c) => (
          <StickyNote key={c} color={c} className="w-44 font-hand text-2xl">
            {c} note
          </StickyNote>
        ))}
        {[-3, 0, 3].map((t) => (
          <StickyNote key={t} tilt={t} className="w-44 font-hand text-2xl">
            tilt={t}
          </StickyNote>
        ))}
        <div>
          <Label>tilt={"{8}"} → clamped to 3°</Label>
          <StickyNote tilt={8} className="w-44 font-hand text-2xl">
            tilt 8
          </StickyNote>
        </div>
        <div>
          <Label>tilt={"{-8}"} → clamped to -3°</Label>
          <StickyNote tilt={-8} className="w-44 font-hand text-2xl">
            tilt -8
          </StickyNote>
        </div>
        <StickyNote fastener="tape" fastenerColor="pink" color="yellow" torn className="mt-4 w-64 pt-8">
          <p className="font-hand text-[46px] leading-none">01</p>
          <h3 className="mt-2 font-display text-2xl font-bold">Boring is a feature</h3>
          <p className="mt-2 font-body text-[17px] leading-relaxed text-ink-body">
            Torn top edge with tape overhanging, body text in Newsreader.
          </p>
        </StickyNote>
        <StickyNote fastener="pin" color="sky" tilt={2} className="mt-4 w-64 pt-8">
          <h3 className="font-display text-2xl font-bold">Write it down</h3>
          <p className="mt-2 font-body text-[17px] leading-relaxed text-ink-body">
            Pinned note with lift on hover.
          </p>
        </StickyNote>
        <StickyNote fastener="none" lift={false} color="mint" className="mt-4 w-44 font-hand text-2xl">
          no lift
        </StickyNote>
      </Section>

      <Section id="sticker" title="6. Sticker">
        {(["yellow", "sky", "pink", "mint", "sheet"] as const).map((c) => (
          <Sticker key={c} color={c}>
            {c}
          </Sticker>
        ))}
        <Sticker shape="pill" color="pink" tilt={-3}>
          pill shape
        </Sticker>
        {[-3, 0, 3].map((t) => (
          <Sticker key={t} tilt={t}>
            tilt={t}
          </Sticker>
        ))}
        <div>
          <Label>tilt={"{8}"} → clamped to 3°</Label>
          <Sticker tilt={8}>tilt 8</Sticker>
        </div>
        <div>
          <Label>wobble off</Label>
          <Sticker wobble={false}>static</Sticker>
        </div>
      </Section>

      <Section id="polaroid" title="7. Polaroid">
        <Polaroid alt="Photo placeholder" caption="that's me, mid-deploy" width={260} />
        <Polaroid alt="Portrait placeholder" aspect="portrait" tilt={-3} tape="pink" width={220} caption="portrait" />
        <Polaroid alt="Landscape placeholder" aspect="landscape" tilt={0} tape width={280} caption="landscape" />
        <div>
          <Label>tilt={"{8}"} → clamped to 3°</Label>
          <Polaroid alt="Clamped placeholder" tilt={8} width={200} lift={false} />
        </div>
      </Section>

      <Section id="index" title="8. Index card">
        <IndexCard number="01" className="w-full max-w-xl">
          <span className="leading-(--rule) font-body text-2xl">A numbered index card</span>
        </IndexCard>
        <IndexCard number="02" href="/kit" stacked className="w-full max-w-xl">
          <span className="leading-(--rule) font-body text-2xl">Link card, stacked, lifts on hover</span>
        </IndexCard>
        <IndexCard rule={32} tape="sky" className="w-full max-w-xl">
          <span className="leading-(--rule) font-body text-xl">Compact 32px rule with tape</span>
        </IndexCard>
        <IndexCard tilt={8} className="w-full max-w-xl">
          <span className="leading-(--rule) font-body text-xl">tilt={"{8}"} → clamped to 3°</span>
        </IndexCard>
      </Section>

      <Section id="doodles" title="9. Doodles">
        {(
          [
            ["Arrow", DoodleArrow],
            ["Sparkle", DoodleSparkle],
            ["Underline", DoodleUnderline],
            ["Circle", DoodleCircle],
            ["Star", DoodleStar],
          ] as const
        ).map(([name, D]) => (
          <div key={name}>
            <Label>{name} (draw)</Label>
            <D size={110} />
            <Label>{name} (static)</Label>
            <D size={110} draw={false} />
          </div>
        ))}
        <div>
          <Label>tilt={"{8}"} → clamped to 3°</Label>
          <DoodleArrow tilt={8} size={110} draw={false} />
        </div>
      </Section>

      <Section id="context" title="In context">
        <div className="paper-graph relative h-[460px] w-full max-w-xl border-[1.5px] border-line">
          <Polaroid
            alt="Photo placeholder"
            caption="that's me, mid-deploy"
            tape
            className="absolute left-1/2 top-10 -translate-x-1/2"
          />
          <StickyNote
            tilt={-3}
            className="absolute bottom-8 right-6 w-48 font-hand text-2xl leading-tight"
          >
            currently: shipping this site
          </StickyNote>
          <DoodleArrow className="absolute bottom-14 left-6 w-28" size={110} />
        </div>
      </Section>
    </main>
  );
}
