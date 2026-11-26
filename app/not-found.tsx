import Link from "next/link";

import { LampSwitch } from "@/components/site/lamp-switch";
import { ThemeSync } from "@/components/site/theme-provider";
import { themeScript } from "@/lib/theme-script";

export const metadata = {
  title: "Not found",
  robots: { index: false, follow: false },
};

// Rendered for unmatched URLs and for notFound() in any segment. It lives under
// the root layout, so the no-flash theme script and the html class are present.
// In production, notFound() from a dynamic segment (missing blog or project
// slug) is served inside the framework error shell instead, which has no root
// layout. So this page carries its own script (no flash), ThemeSync (re-applies
// after hydration) and a lamp.
export default function NotFound() {
  return (
    <>
    <script dangerouslySetInnerHTML={{ __html: themeScript }} />
    <ThemeSync />
    <main className="paper-dots flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="font-hand text-[26px] text-pencil">oops, torn out of the notebook</p>
      <h1 className="font-display text-5xl font-extrabold text-ink">Page not found</h1>
      <p className="max-w-md font-body text-lg text-ink-body">
        That page does not exist or has moved.
      </p>
      <Link
        href="/"
        className="rounded-full bg-primary px-6 py-3 font-display font-bold text-primary-foreground shadow-pill"
      >
        Back home
      </Link>
      <LampSwitch variant="labelled" />
    </main>
    </>
  );
}
