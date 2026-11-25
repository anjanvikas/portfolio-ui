/** Mirrors `.lift` in docs/design/canvas/Main.dc.html. */
export const LIFT_CLASSES =
  "transition-[rotate,translate,scale,box-shadow] duration-lift ease-spring motion-safe:hover:rotate-0 motion-safe:hover:-translate-y-1.5 motion-safe:hover:scale-[1.02] hover:shadow-lift hover:z-10 focus-within:z-10";

/** Keyboard equivalents, for parts that are links. */
export const LIFT_FOCUS_CLASSES =
  "motion-safe:focus-visible:rotate-0 motion-safe:focus-visible:-translate-y-1.5 motion-safe:focus-visible:scale-[1.02] focus-visible:shadow-lift focus-visible:z-10";

/** Mirrors `.pill` in docs/design/canvas/Main.dc.html. Hover only. */
export const PILL_HOP_CLASSES =
  "transition-[translate,rotate] duration-hop ease-spring motion-safe:hover:-translate-y-[3px] motion-safe:hover:-rotate-1";
