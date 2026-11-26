import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { withTilt } from "@/lib/tilt";
import { LIFT_CLASSES } from "./motion";
import { PushPin, type PinColor } from "./push-pin";
import { Tape, type TapeColor } from "./tape";

const COLOR = {
  yellow: "bg-sticky on-color",
  sky: "bg-sticky-sky on-color",
  mint: "bg-sticky-mint on-color",
  pink: "bg-sticky-pink on-color",
} as const;

const TORN =
  "[clip-path:polygon(0_3%,6%_0,14%_2%,24%_0,38%_2%,52%_0,66%_2%,80%_0,92%_2%,100%_0,100%_100%,0_100%)]";

type Fastening =
  | { fastener?: "none"; fastenerColor?: undefined }
  | { fastener: "tape"; fastenerColor?: TapeColor }
  | { fastener: "pin"; fastenerColor?: PinColor };

export type StickyNoteProps = Fastening & {
  color?: keyof typeof COLOR;
  tilt?: number;
  torn?: boolean;
  lift?: boolean;
  as?: "div" | "li" | "article" | "aside";
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
};

export function StickyNote(props: StickyNoteProps) {
  const {
    color = "yellow",
    tilt = -2,
    torn = false,
    lift = true,
    as: As = "div",
    children,
    className,
    style,
  } = props;
  return (
    <As
      style={withTilt(tilt, style)}
      className={cn(
        "on-color relative rotate-(--tilt) p-[18px] text-ink",
        // when torn, only the bg colour lives on a clipped inner layer, so the
        // fastener overhangs and the shadow is kept on the root
        "shadow-note",
        !torn && COLOR[color],
        lift && LIFT_CLASSES,
        className,
      )}
    >
      {torn && (
        <span
          aria-hidden="true"
          className={cn("absolute inset-0", COLOR[color], TORN)}
        />
      )}
      {props.fastener === "tape" && (
        <Tape
          color={props.fastenerColor}
          className="absolute -top-3 left-1/2 -translate-x-1/2"
        />
      )}
      {props.fastener === "pin" && (
        <PushPin
          color={props.fastenerColor}
          className="absolute -top-2.5 left-1/2 -translate-x-1/2"
        />
      )}
      <div className="relative">{children}</div>
    </As>
  );
}
