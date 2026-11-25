// =============================================================================
// FALLBACK DEFAULTS for the notebook home (SCRUM-108, SCRUM-116).
// The live copy is edited in /admin/home and served by GET /api/v1/home; this
// file is what shows when a field is empty or the API is down (see resolve.ts).
// HEADLINE_* and the section headings stay in code (design-owned).
// =============================================================================
import type { HomeContent } from "@/lib/api";
import type { HighlightColor } from "../parts/highlight";
import type { PinColor } from "../parts/push-pin";
import type { TapeColor } from "../parts/tape";

/** Cycling hero word. The first entry is the SSR / no-JS / reduced-motion word. */
export const HEADLINE_WORDS: readonly { word: string; color: HighlightColor }[] =
  [
    { word: "reliable", color: "yellow" },
    { word: "fast", color: "sky" },
    { word: "calm", color: "mint" },
    { word: "honest", color: "pink" },
  ];

/** Static sentence read by assistive tech instead of the cycling visual. */
export const HEADLINE_SR_TEXT =
  "I build software that feels reliable, fast, calm and honest.";

export type ResolvedHomeContent = HomeContent;

export const HOME_DEFAULTS: ResolvedHomeContent = {
  open_to_roles: true,
  open_to_roles_label: "Open to new roles",
  hero: {
    greeting: "hi, I'm",
    caption: "that's me, mid-deploy",
    note: "currently: shipping this site in Go + Next.js",
    hint: "the headline rewrites itself every couple of seconds",
  },
  beliefs: [
    {
      title: "Boring is a feature",
      body: "Pick the dull, well-understood tool. Spend the novelty budget on the product, not the plumbing.",
    },
    {
      title: "Write it down",
      body: "A decision without a note is a decision you'll make twice. That's half of why the blog exists.",
    },
    {
      title: "Ship, then sand",
      body: "Get a rough version in front of people early. Polish what they actually touch.",
    },
  ],
  looking_for: {
    intro: "tick the boxes — each one draws a bit of the picture",
    cta_label: "Sounds like you? Let's chat",
    done_note: "picture complete ✿",
    items: [
      { label: "Work that ships", sub: "real users, real feedback, short loops" },
      {
        label: "A problem worth caring about",
        sub: "something I'd explain to a friend with a straight face",
      },
      {
        label: "A team that writes things down",
        sub: "reviews, docs, and people who like to teach",
      },
    ],
  },
  stickers: [
    { name: "Go", color: "sky", shape: "pill" },
    { name: "TypeScript", color: "yellow", shape: "rounded" },
    { name: "Next.js", color: "sheet", shape: "pill" },
    { name: "Postgres", color: "sky", shape: "rounded" },
    { name: "Python", color: "mint", shape: "pill" },
    { name: "Docker", color: "pink", shape: "rounded" },
    { name: "Cloud Run", color: "sheet", shape: "pill" },
    { name: "Vercel", color: "mint", shape: "rounded" },
  ],
};

type Fastener =
  | { kind: "tape"; color: TapeColor }
  | { kind: "pin"; color: PinColor };

/** Design-owned belief styling, applied by position. */
export const BELIEF_STYLES: readonly {
  color: "yellow" | "sky" | "mint";
  fastener: Fastener;
  tilt: number;
}[] = [
  { color: "yellow", fastener: { kind: "tape", color: "pink" }, tilt: -2.5 },
  { color: "sky", fastener: { kind: "pin", color: "red" }, tilt: 1.8 },
  { color: "mint", fastener: { kind: "tape", color: "yellow" }, tilt: -1 },
];

/** Design-owned sticker tilts, cycled by position. */
export const STICKER_TILTS = [-3, 3, -1, 2, -2, 1, -3, 2] as const;
