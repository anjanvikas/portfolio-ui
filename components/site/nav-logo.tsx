import Link from "next/link";

import { Highlight } from "./parts/highlight";

export function NavLogo() {
  return (
    <Link
      href="/"
      aria-label="Anjan Vikas Reddy, home"
      className="rounded-full font-hand text-[34px] font-bold leading-none text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <Highlight color="yellow">Anjan.</Highlight>
    </Link>
  );
}
