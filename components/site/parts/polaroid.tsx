import Image from "next/image";
import { cn } from "@/lib/utils";
import { withTilt } from "@/lib/tilt";
import { LIFT_CLASSES } from "./motion";
import { Tape, type TapeColor } from "./tape";

const ASPECT = {
  square: "aspect-[272/290]",
  portrait: "aspect-[3/4]",
  landscape: "aspect-[4/3]",
} as const;

export function Polaroid({
  src,
  alt,
  caption,
  width = 300,
  aspect = "square",
  tilt = 3,
  tape = false,
  lift = true,
  priority,
  sizes,
  className,
}: {
  src?: string;
  alt: string;
  caption?: string;
  width?: number;
  aspect?: keyof typeof ASPECT;
  tilt?: number;
  tape?: boolean | TapeColor;
  lift?: boolean;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  const tapeColor: TapeColor | null =
    tape === true ? "sky" : tape === false ? null : tape;
  return (
    <figure
      style={{ ...withTilt(tilt), width }}
      className={cn(
        "relative max-w-full rotate-(--tilt) bg-polaroid border-[1.5px] border-line p-3.5 pb-14 shadow-note",
        lift && LIFT_CLASSES,
        className,
      )}
    >
      {tapeColor && (
        <Tape
          color={tapeColor}
          className="absolute -top-4 left-1/2 -translate-x-1/2"
        />
      )}
      <div className={cn("relative w-full overflow-hidden", ASPECT[aspect])}>
        {src ? (
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            sizes={sizes ?? `${width}px`}
            className="object-cover"
          />
        ) : (
          <div
            role="img"
            aria-label={alt}
            className="flex size-full items-center justify-center bg-paper font-mono text-sm text-pencil"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, transparent 0 10px, color-mix(in oklab, var(--color-ink) 6%, transparent) 10px 11px)",
            }}
          >
            [ photo ]
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="on-color absolute inset-x-0 bottom-3 text-center font-hand text-[26px] leading-none text-ink">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
