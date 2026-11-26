"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { LogOut, PanelLeft, PanelLeftClose } from "lucide-react";

import { cn } from "@/lib/utils";
import { LampSwitch } from "@/components/site/lamp-switch";
import { ADMIN_NAV, isAdminActive } from "./admin-nav";

// The admin shell wraps every authenticated admin page (the login page lives
// outside this route group, so it never gets the sidebar). It is a client
// component: the data on the pages it wraps is fetched client-side with the
// JWT cookie, never server-rendered (SCRUM-65). The collapse state lives here
// so it survives navigation between admin pages (Next preserves layouts).
//
// Responsive behaviour:
// - mobile (<md): icon-only rail, labels always hidden
// - desktop (md+): full sidebar with labels, plus a manual collapse toggle
//   that drops it back to the icon-only rail
export default function AdminShellLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function onSignOut() {
    setSigningOut(true);
    try {
      // Clears the httpOnly cookie (and best-effort tells the Go API). We
      // redirect regardless so the user can never get stuck in the shell.
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  // A label is visible only at md+ AND when not collapsed — the single rule
  // that drives both the mobile icon-only rail and the desktop collapse.
  const labelCls = cn(
    "truncate font-display text-sm font-medium",
    collapsed ? "hidden" : "hidden md:inline",
  );

  return (
    <div className="flex min-h-screen bg-paper text-ink">
      <aside
        className={cn(
          "sticky top-0 flex h-screen shrink-0 border-r border-ink/15 bg-sheet transition-[width] duration-150",
          collapsed ? "w-16" : "w-16 md:w-60",
        )}
      >
        {/* Ring-binder holes on the spine edge (decorative) */}
        <div
          aria-hidden="true"
          className="relative z-10 flex w-4 shrink-0 flex-col justify-evenly border-r border-ink/30 py-6"
        >
          {Array.from({ length: 9 }, (_, i) => (
            <span
              key={i}
              className="-mr-2 ml-auto block h-4 w-4 rounded-full border border-ink/40 bg-paper"
            />
          ))}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Header: brand + logout */}
          <div className="flex h-14 items-center gap-2 border-b border-rule-blue pl-2 pr-2 md:h-16">
            <span
              className={cn(
                "font-display text-base font-bold",
                collapsed ? "hidden" : "hidden md:inline",
              )}
            >
              Workbench
            </span>
            <button
              type="button"
              onClick={onSignOut}
              disabled={signingOut}
              aria-label="Sign out"
              title="Sign out"
              className="ml-auto inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/30 text-ink transition-colors hover:bg-margin-red disabled:opacity-60"
            >
              <LogOut strokeWidth={2} className="h-4 w-4" />
            </button>
          </div>

          {/* Primary nav: divider tabs flush with the spine */}
          <nav
            aria-label="Admin sections"
            className="flex flex-1 flex-col gap-1.5 overflow-y-auto py-3 pl-3"
          >
            {ADMIN_NAV.map((item) => {
              const active = isAdminActive(item.href, pathname);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  title={item.label}
                  className={cn(
                    "flex items-center gap-3 py-2 pl-2.5 pr-2 text-ink transition-colors",
                    // Divider tab: flat edges, runs to the page edge and joins it.
                    active
                      ? "relative -mr-px border-y border-l border-ink/30 bg-highlight-yellow on-color font-semibold"
                      : "border-y border-l border-transparent hover:bg-paper",
                  )}
                >
                  <Icon strokeWidth={2} className="h-5 w-5 shrink-0" />
                  <span className={labelCls}>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Lamp: labelled on the expanded sidebar (md+), icon-only on the rail.
              It sits here, not beside Sign out, because the labelled pill does
              not fit the 240px header next to the brand and Sign out. */}
          <div
            className={cn(
              "flex border-t border-rule-blue py-2",
              // 44px button centred on the 48px rail; left-aligned with padding when expanded
              collapsed ? "justify-center" : "justify-center md:justify-start md:pl-3",
            )}
          >
            <LampSwitch className={collapsed ? "" : "md:hidden"} />
            {!collapsed && (
              <LampSwitch variant="labelled" className="hidden md:inline-flex" />
            )}
          </div>

          {/* Collapse toggle: desktop only (mobile is always icon-only) */}
          <div className="hidden border-t border-rule-blue py-2 pl-3 md:block">
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-pressed={collapsed}
              className="flex w-full items-center gap-3 py-2 pl-2.5 pr-2 text-ink transition-colors hover:bg-paper"
            >
              {collapsed ? (
                <PanelLeft strokeWidth={2} className="h-5 w-5 shrink-0" />
              ) : (
                <PanelLeftClose strokeWidth={2} className="h-5 w-5 shrink-0" />
              )}
              <span
                className={cn(
                  "font-display text-sm font-medium",
                  collapsed ? "hidden" : "inline",
                )}
              >
                Collapse
              </span>
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
