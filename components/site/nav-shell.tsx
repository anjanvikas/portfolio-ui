"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import { NavTabs } from "./nav-tabs";

export function NavShell({
  logo,
  sayHi,
  lamp,
}: {
  logo: ReactNode;
  sayHi: ReactNode;
  lamp: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close on route change ("reset state when derived value changes" pattern).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  // Escape closes and returns focus to the toggle; listener only while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && toggleRef.current?.offsetParent) {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className="flex items-center justify-between gap-4 rounded-full border-2 border-line bg-sheet py-2 pl-4 pr-2 md:py-3 md:pl-[22px] md:pr-3.5">
        {logo}
        <div className="flex items-center gap-1.5">
          <div className="hidden md:block">
            <NavTabs variant="strip" />
          </div>
          {/* Desktop: lamp sits left of Say hi. Mobile: right of it, before the menu. */}
          <div className="hidden md:block">{lamp}</div>
          {sayHi}
          <div className="md:hidden">{lamp}</div>
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="nav-drawer"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-line bg-sheet text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:hidden"
          >
            {open ? (
              <X aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Menu aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>
      <div
        id="nav-drawer"
        hidden={!open}
        className="mt-2 rounded-[18px] border-2 border-line bg-sheet p-3 md:hidden"
      >
        <NavTabs variant="drawer" onNavigate={() => setOpen(false)} />
      </div>
    </>
  );
}
