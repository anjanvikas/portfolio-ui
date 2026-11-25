import { HighlightHeading } from "../parts/highlight";
import { Sticker } from "../parts/sticker";
import { TOOLS } from "./content";
import { HomeSection } from "./section";

export function LaptopStickers() {
  return (
    <HomeSection>
      <HighlightHeading color="mint">Stickers on my laptop</HighlightHeading>
      <p className="mt-2.5 font-hand text-[26px] text-pencil">a.k.a. the tools I reach for</p>
      <ul className="mt-8 flex flex-wrap gap-[18px]">
        {TOOLS.map((t) => (
          <li key={t.name}>
            <Sticker wobble tilt={t.tilt} color={t.color} shape={t.shape}>
              {t.name}
            </Sticker>
          </li>
        ))}
      </ul>
    </HomeSection>
  );
}
