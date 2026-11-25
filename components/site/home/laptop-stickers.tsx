import { HighlightHeading } from "../parts/highlight";
import { Sticker } from "../parts/sticker";
import type { HomeContent } from "@/lib/api";
import { STICKER_TILTS } from "./content";
import { HomeSection } from "./section";

export function LaptopStickers({ stickers }: { stickers: HomeContent["stickers"] }) {
  return (
    <HomeSection>
      <HighlightHeading color="mint">Stickers on my laptop</HighlightHeading>
      <p className="mt-2.5 font-hand text-[26px] text-pencil">a.k.a. the tools I reach for</p>
      <ul className="mt-8 flex flex-wrap gap-[18px]">
        {stickers.map((t, i) => (
          <li key={t.name}>
            <Sticker wobble tilt={STICKER_TILTS[i % STICKER_TILTS.length]} color={t.color} shape={t.shape}>
              {t.name}
            </Sticker>
          </li>
        ))}
      </ul>
    </HomeSection>
  );
}
