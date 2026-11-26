import Link from "next/link";
import type { AnchorHTMLAttributes, ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { PILL_HOP_CLASSES } from "./motion";

type Common = {
  variant?: "primary" | "secondary" | "highlight" | "danger";
  size?: "sm" | "md" | "lg";
  /** Drops the hop/tilt hover (admin workbench). Default false. */
  still?: boolean;
  external?: boolean;
  children: ReactNode;
  className?: string;
};

type AsLink = Common & { href: string } & Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    keyof Common | "href"
  >;
type AsButton = Common & { href?: undefined } & Omit<
    ComponentPropsWithRef<"button">,
    keyof Common
  >;

export type PillButtonProps = AsLink | AsButton;

const base =
  "inline-flex items-center justify-center rounded-full text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

export function PillButton(props: PillButtonProps) {
  const {
    variant = "primary",
    size = "md",
    still = false,
    external,
    className,
    children,
  } = props;
  const classes = cn(
    base,
    still ? "transition-colors disabled:cursor-not-allowed disabled:bg-transparent disabled:text-current disabled:shadow-none disabled:outline-2 disabled:-outline-offset-2 disabled:outline-dashed disabled:outline-current/40" : PILL_HOP_CLASSES,
    variant === "primary" &&
      "bg-primary text-primary-foreground font-bold shadow-pill px-[26px] py-[15px]",
    variant === "secondary" &&
      "bg-sheet text-ink border-2 border-line font-semibold px-[22px] py-[13px]",
    variant === "highlight" &&
      "bg-highlight-yellow on-color font-bold px-[26px] py-[15px]",
    variant === "danger" &&
      "bg-margin-red on-color font-bold px-[22px] py-[13px]",
    size === "sm" && "px-3.5 py-1.5 text-sm",
    size === "lg" && "text-lg",
    className,
  );

  if (props.href !== undefined) {
    const {
      variant: _v,
      size: _s,
      still: _st,
      external: _e,
      className: _c,
      children: _ch,
      href,
      ...rest
    } = props as AsLink;
    void _v; void _s; void _st; void _e; void _c; void _ch;
    if (external) {
      return (
        <a
          {...rest}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
        >
          {children}
        </a>
      );
    }
    return (
      <Link {...rest} href={href} className={classes}>
        {children}
      </Link>
    );
  }

  const {
    variant: _v,
    size: _s,
    still: _st,
    external: _e,
    className: _c,
    children: _ch,
    href: _h,
    type,
    ...rest
  } = props as AsButton;
  void _v; void _s; void _st; void _e; void _c; void _ch; void _h;
  return (
    <button {...rest} type={type ?? "button"} className={classes}>
      {children}
    </button>
  );
}
