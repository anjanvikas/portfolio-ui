import { cn } from "@/lib/utils";
import { HighlightHeading } from "../parts/highlight";
import { StickyNote } from "../parts/sticky-note";
import { BELIEFS } from "./content";
import { HomeSection } from "./section";

export function Beliefs() {
  return (
    <HomeSection>
      <div className="flex flex-wrap items-baseline gap-4">
        <HighlightHeading color="pink">3 things I believe in</HighlightHeading>
        <span className="font-hand text-[26px] text-pencil">(hover them, they wiggle)</span>
      </div>
      <ul className="mt-10 grid grid-cols-1 gap-9 md:grid-cols-3">
        {BELIEFS.map((b, i) => {
          const common = {
            as: "li" as const,
            color: b.color,
            tilt: b.tilt,
            torn: i === 0,
            className: cn("px-7 pt-[34px] pb-[30px]", i === 1 && "md:translate-y-3.5"),
          };
          const body = (
            <>
              <p aria-hidden="true" className="font-hand text-[46px] leading-none">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2.5 mb-2 font-display text-2xl font-bold">{b.title}</h3>
              <p className="text-[17px] leading-[1.55] text-ink/80">{b.body}</p>
            </>
          );
          return b.fastener.kind === "tape" ? (
            <StickyNote key={b.title} {...common} fastener="tape" fastenerColor={b.fastener.color}>
              {body}
            </StickyNote>
          ) : (
            <StickyNote key={b.title} {...common} fastener="pin" fastenerColor={b.fastener.color}>
              {body}
            </StickyNote>
          );
        })}
      </ul>
    </HomeSection>
  );
}
