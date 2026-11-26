"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { PillButton } from "../parts/pill-button";
import { SCENE_PANELS } from "./scene-panels";

const TINTS = ["bg-tint-sky", "bg-tint-yellow", "bg-tint-pink"] as const;

// "What I'm looking for": ticking a box draws a panel; all three reveal the
// "Let's chat" CTA. The reveal is plain conditional rendering (AC3), never
// gated on animation events.
export function LookingFor({
  items,
  copy,
}: {
  items: readonly { label: string; sub: string }[];
  copy: { intro: string; cta_label: string; done_note: string };
}) {
  const [done, setDone] = useState<boolean[]>(() => items.map(() => false));
  const cut = copy.intro.lastIndexOf(" ");
  const leadWords = cut === -1 ? "" : copy.intro.slice(0, cut);
  const lastWord = cut === -1 ? copy.intro : copy.intro.slice(cut + 1);
  const allDone = done.every(Boolean);
  const toggle = (k: number) =>
    setDone((d) => d.map((v, i) => (i === k ? !v : v)));

  return (
    <div className="flex flex-wrap gap-8 rounded-[18px] border-2 border-line bg-sheet p-6 md:gap-10 md:p-11">
      <div className="min-w-0 flex-[1_1_340px]">
        <h2 className="font-display text-[32px] font-extrabold text-ink md:text-[40px]">
          What I&rsquo;m looking for
        </h2>
        <p className="mt-2.5 mb-6 font-hand text-[26px] text-pencil">
          {leadWords}
          {leadWords ? " " : ""}
          <span className="whitespace-nowrap">
            {lastWord}
            <span aria-hidden="true" className="hidden lg:inline">
              {" →"}
            </span>
          </span>
        </p>
        <ul className="flex flex-col gap-3.5">
          {items.map((item, k) => (
            <li key={k}>
              <button
                type="button"
                aria-pressed={done[k]}
                onClick={() => toggle(k)}
                className={cn(
                  "flex min-h-16 w-full cursor-pointer items-center gap-4 rounded-[14px] border-2 border-line px-[18px] py-3 text-left font-display text-lg font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:text-xl",
                  done[k] ? TINTS[k % TINTS.length] : "bg-sheet",
                )}
              >
                <span
                  aria-hidden="true"
                  className="flex size-[30px] shrink-0 -rotate-3 items-center justify-center rounded-md border-[2.5px] border-line-strong bg-sheet"
                >
                  {done[k] && (
                    <Check
                      strokeWidth={3.4}
                      className="size-[22px] text-pin-green motion-safe:animate-pop"
                    />
                  )}
                </span>
                <span>
                  {item.label}
                  <span className="block text-[15px] font-normal text-pencil">
                    {item.sub}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div role="status" aria-live="polite">
          {allDone && (
            <div className="mt-[26px] flex flex-wrap items-center gap-4 motion-safe:animate-pop">
              <PillButton
                variant="primary"
                size="lg"
                href="/contact"
                className="shadow-[0_3px_0_0_var(--highlight-pink)]"
              >
                {copy.cta_label}
              </PillButton>
              <span aria-hidden="true" className="font-hand text-2xl">
                {copy.done_note}
              </span>
            </div>
          )}
        </div>
      </div>

      <div
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
        className="grid min-w-0 flex-[1_1_420px] gap-3.5"
      >
        {items.map((_, k) => {
          const Panel = SCENE_PANELS[k % SCENE_PANELS.length];
          return (
          <div
            key={k}
            className={cn(
              "relative min-h-[180px] overflow-hidden rounded-xl border-2 border-line md:min-h-[300px]",
              TINTS[k % TINTS.length],
            )}
          >
            {done[k] ? (
              <Panel />
            ) : (
              <p
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center p-3 text-center font-hand text-[22px] text-pencil"
              >
                panel {k + 1}
              </p>
            )}
          </div>
          );
        })}
      </div>
    </div>
  );
}
