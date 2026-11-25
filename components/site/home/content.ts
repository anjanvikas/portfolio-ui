// =============================================================================
// PLACEHOLDER COPY for the notebook home (SCRUM-108).
// Everything on the home page that is NOT served by the API lives in this one
// file. Most strings are the concept-canvas copy (docs/design/canvas/
// Main.dc.html) and are waiting for the owner's real words. Edit here only.
// =============================================================================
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

/** No profile field exists for this; flip here (a CMS toggle is a future story). */
export const OPEN_TO_ROLES = true;

export const HERO_ASIDES = {
  greeting: "hi, I'm",
  caption: "that's me, mid-deploy",
  note: "currently: shipping this site in Go + Next.js",
  hint: "the headline rewrites itself every couple of seconds",
} as const;

type Fastener =
  | { kind: "tape"; color: TapeColor }
  | { kind: "pin"; color: PinColor };

export const BELIEFS: readonly {
  title: string;
  body: string;
  color: "yellow" | "sky" | "mint";
  fastener: Fastener;
  tilt: number;
}[] = [
  {
    title: "Boring is a feature",
    body: "Pick the dull, well-understood tool. Spend the novelty budget on the product, not the plumbing.",
    color: "yellow",
    fastener: { kind: "tape", color: "pink" },
    tilt: -2.5,
  },
  {
    title: "Write it down",
    body: "A decision without a note is a decision you'll make twice. That's half of why the blog exists.",
    color: "sky",
    fastener: { kind: "pin", color: "red" },
    tilt: 1.8,
  },
  {
    title: "Ship, then sand",
    body: "Get a rough version in front of people early. Polish what they actually touch.",
    color: "mint",
    fastener: { kind: "tape", color: "yellow" },
    tilt: -1,
  },
];

export const CHECKLIST: readonly { label: string; sub: string }[] = [
  { label: "Work that ships", sub: "real users, real feedback, short loops" },
  {
    label: "A problem worth caring about",
    sub: "something I'd explain to a friend with a straight face",
  },
  {
    label: "A team that writes things down",
    sub: "reviews, docs, and people who like to teach",
  },
];

/** Laptop stickers: the owner's curated tool list in the canvas sticker style. */
export const TOOLS: readonly {
  name: string;
  color: "yellow" | "sky" | "pink" | "mint" | "sheet";
  shape: "rounded" | "pill";
  tilt: number;
}[] = [
  { name: "Go", color: "sky", shape: "pill", tilt: -3 },
  { name: "TypeScript", color: "yellow", shape: "rounded", tilt: 3 },
  { name: "Next.js", color: "sheet", shape: "pill", tilt: -1 },
  { name: "Postgres", color: "sky", shape: "rounded", tilt: 2 },
  { name: "Python", color: "mint", shape: "pill", tilt: -2 },
  { name: "Docker", color: "pink", shape: "rounded", tilt: 1 },
  { name: "Cloud Run", color: "sheet", shape: "pill", tilt: -3 },
  { name: "Vercel", color: "mint", shape: "rounded", tilt: 2 },
];
