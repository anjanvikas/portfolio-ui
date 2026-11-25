import { cn } from "@/lib/utils";

const COLOR = {
  red: "bg-pin-red",
  blue: "bg-pen-blue",
  green: "bg-pin-green",
  yellow: "bg-highlight-yellow",
} as const;
const SIZE = { sm: "size-5", md: "size-6" } as const;

export type PinColor = keyof typeof COLOR;

export function PushPin({
  color = "red",
  size = "md",
  className,
}: {
  color?: PinColor;
  size?: keyof typeof SIZE;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block rounded-full border-2 border-ink shadow-pin",
        COLOR[color],
        SIZE[size],
        className,
      )}
    />
  );
}
