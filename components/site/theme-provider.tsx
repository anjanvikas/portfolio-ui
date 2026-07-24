"use client";

type Theme = "light" | "dark";

// Dark mode is disabled site-wide (forced light) — see the site memory note on
// blocking dark mode. This module keeps the same shape as the old
// useSyncExternalStore-based provider (theme/toggle/setTheme) so callers don't
// need to change, but it no longer reads or writes the `.dark` class: theme is
// always "light" and toggle/setTheme are no-ops. The inline script in
// app/layout.tsx actively strips any stale `dark` class from prior visits.

export function setTheme(_next: Theme) {
  // no-op: dark mode is disabled
}

export function useTheme() {
  return { theme: "light" as Theme, toggle: () => {}, setTheme };
}
