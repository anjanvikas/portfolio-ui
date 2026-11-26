"use client";

import { useEffect, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const KEY = "theme";
const root = () => document.documentElement;

// Choice made this page view when storage is blocked, so an OS theme change
// does not override an explicit lamp choice.
let memoryChoice: Theme | null = null;

function stored(): Theme | null {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "light" || v === "dark") return v;
  } catch {
    // blocked: fall through to the in-memory choice
  }
  return memoryChoice;
}

function systemDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function apply(next: Theme) {
  root().classList.toggle("dark", next === "dark");
  root().style.colorScheme = next;
}

// The <html class> is the single source of truth. The pre-paint script in
// app/layout.tsx sets it before first paint; this store only observes it and
// keeps it in sync with other tabs and (when there is no stored choice) the OS.
function subscribe(notify: () => void) {
  const mo = new MutationObserver(notify);
  mo.observe(root(), { attributes: true, attributeFilter: ["class"] });

  // Another tab changed the lamp choice.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== null && e.key !== KEY) return;
    apply(stored() ?? (systemDark() ? "dark" : "light"));
  };
  window.addEventListener("storage", onStorage);

  // OS setting changed: follow it live, but only while no choice is stored.
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystem = () => {
    if (stored() === null) apply(mq.matches ? "dark" : "light");
  };
  mq.addEventListener("change", onSystem);

  return () => {
    mo.disconnect();
    window.removeEventListener("storage", onStorage);
    mq.removeEventListener("change", onSystem);
  };
}

const getSnapshot = (): Theme =>
  root().classList.contains("dark") ? "dark" : "light";
const getServerSnapshot = (): Theme => "light";

export function setTheme(next: Theme) {
  memoryChoice = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Storage blocked: the choice still applies for this page view.
  }
  const flip = () => apply(next);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // The view transition cross-fades the whole page (gradients included) in
  // ~500 ms (--motion-lamp). Unsupported browsers and reduced motion flip instantly.
  if (typeof document.startViewTransition === "function" && !reduce) {
    document.startViewTransition(flip);
  } else {
    flip();
  }
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    theme,
    toggle: () => setTheme(theme === "dark" ? "light" : "dark"),
    setTheme,
  };
}

// Re-applies the stored/system theme on mount. The no-flash script covers normal
// pages; this covers the framework error shell (`<html id="__next_error__">`
// served for notFound() in a dynamic segment), where the root layout's html
// class is not rendered and a client recovery can strip what the script set.
export function ThemeSync() {
  useTheme(); // keeps the cross-tab and system-change subscriptions alive
  useEffect(() => {
    apply(stored() ?? (systemDark() ? "dark" : "light"));
  }, []);
  return null;
}
