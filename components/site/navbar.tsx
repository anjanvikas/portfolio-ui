import { NavLogo } from "./nav-logo";
import { LampSwitch } from "./lamp-switch";
import { NavShell } from "./nav-shell";
import { SayHi } from "./say-hi";

// Notebook-tab nav: pill strip on desktop, logo + Say hi + menu disclosure on
// mobile. In flow (not sticky), per the canvas.
export function Navbar() {
  return (
    <header className="mx-auto w-full max-w-[1200px] px-4 pt-4 md:px-6 md:pt-7">
      <nav aria-label="Primary">
        <NavShell logo={<NavLogo />} sayHi={<SayHi />} lamp={<LampSwitch />} />
      </nav>
    </header>
  );
}
