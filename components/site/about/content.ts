// =============================================================================
// HARD-CODED COPY (SCRUM-111), candidate for CMS, see plan Q2 (SCRUM-116 is the
// CMS-backed pattern). Design-owned microcopy for /about. Profile, experience
// and testimonial content comes from the API; only the strings below live here.
// =============================================================================
import type { HighlightColor } from "../parts/highlight";
import type { StickyNoteProps } from "../parts/sticky-note";
import type { TapeColor } from "../parts/tape";

export const ABOUT_EYEBROW = "About · page one";
export const RETURN_TO_LABEL = "if found, please return to:";
export const POLAROID_CAPTION = "that’s me, mid-deploy";
/** One Caveat line, at most 80 chars. Not in the API: replace when it is. */
export const NOW_LINE = "Right now: building this notebook, one page at a time.";
export const EXPERIENCE_HEADING = "Where I’ve worked";
export const EXPERIENCE_HEADING_COLOR: HighlightColor = "mint";
export const TESTIMONIALS_HEADING = "Notes from people I’ve worked with";
export const TESTIMONIALS_HEADING_COLOR: HighlightColor = "pink";

/** Static tilts (degrees, capped at 3 by lib/tilt.ts), cycled by index. */
export const TESTIMONIAL_TILTS = [-2, 1.5, -1, 2] as const;
/** Mobile (below sm) tilts, capped at 1.5 degrees per the plan. */
export const TESTIMONIAL_TILTS_MOBILE = [-1.5, 1, -1, 1.5] as const;
export const TESTIMONIAL_COLORS: readonly NonNullable<StickyNoteProps["color"]>[] =
  ["yellow", "sky", "mint", "pink"];
/** Tape contrasts with the note it holds. Same order as TESTIMONIAL_COLORS. */
export const TESTIMONIAL_TAPES: readonly TapeColor[] = [
  "pink",
  "yellow",
  "sky",
  "mint",
];
