import type { CSSProperties } from "react";

import type { Testimonial } from "@/lib/api";

import {
  TESTIMONIAL_COLORS,
  TESTIMONIAL_TAPES,
  TESTIMONIAL_TILTS,
  TESTIMONIAL_TILTS_MOBILE,
} from "./about/content";
import { StickyNote } from "./parts/sticky-note";

// "Role, Company", dropping either half when it is missing.
function attribution(t: Testimonial): string {
  return [t.author_role, t.author_company].filter(Boolean).join(", ");
}

// Taped-in notes (SCRUM-111). Tint, tape and tilt cycle by index; the tilt is
// capped at 3 degrees by the part. The parent section clips horizontal overflow.
export function TestimonialsStrip({ items }: { items: Testimonial[] }) {
  if (items.length === 0) return null;

  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-x-9 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((t, i) => {
        const attr = attribution(t);
        return (
          <StickyNote
            key={t.id}
            as="li"
            color={TESTIMONIAL_COLORS[i % TESTIMONIAL_COLORS.length]}
            fastener="tape"
            fastenerColor={TESTIMONIAL_TAPES[i % TESTIMONIAL_TAPES.length]}
            tilt={TESTIMONIAL_TILTS[i % TESTIMONIAL_TILTS.length]}
            style={
              {
                "--tilt-m": `${TESTIMONIAL_TILTS_MOBILE[i % TESTIMONIAL_TILTS_MOBILE.length]}deg`,
              } as CSSProperties
            }
            className="px-7 pt-[38px] pb-[26px] max-sm:rotate-(--tilt-m)"
          >
            <blockquote className="m-0 text-lg leading-[1.6] text-ink-body">
              {"“"}
              {t.quote}
              {"”"}
            </blockquote>
            <footer className="mt-[18px]">
              <p className="font-hand text-[28px] leading-none text-ink">
                {"— "}
                {t.author_name}
              </p>
              {attr ? (
                <p className="mt-1.5 font-mono text-[13px] text-pencil">{attr}</p>
              ) : null}
            </footer>
          </StickyNote>
        );
      })}
    </ul>
  );
}
