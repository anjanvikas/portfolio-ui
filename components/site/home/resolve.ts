import type { HomeContent } from "@/lib/api";
import { HOME_DEFAULTS, type ResolvedHomeContent } from "./content";

const str = (v: string | undefined | null, d: string) => v?.trim() || d;
const arr = <T>(v: T[] | undefined | null, d: T[]) => (v && v.length ? v : d);

/** Per-field merge of the API copy over HOME_DEFAULTS. Pure; safe on server and client. */
export function resolveHomeContent(api: HomeContent | null): ResolvedHomeContent {
  const d = HOME_DEFAULTS;
  return {
    open_to_roles: api?.open_to_roles ?? true,
    open_to_roles_label: str(api?.open_to_roles_label, d.open_to_roles_label),
    hero: {
      greeting: str(api?.hero?.greeting, d.hero.greeting),
      caption: str(api?.hero?.caption, d.hero.caption),
      note: str(api?.hero?.note, d.hero.note),
      hint: str(api?.hero?.hint, d.hero.hint),
    },
    beliefs: arr(api?.beliefs, d.beliefs),
    looking_for: {
      intro: str(api?.looking_for?.intro, d.looking_for.intro),
      cta_label: str(api?.looking_for?.cta_label, d.looking_for.cta_label),
      done_note: str(api?.looking_for?.done_note, d.looking_for.done_note),
      items: arr(api?.looking_for?.items, d.looking_for.items),
    },
    stickers: arr(api?.stickers, d.stickers),
  };
}
