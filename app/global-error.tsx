"use client";

import { ThemeSync } from "@/components/site/theme-provider";
import { themeScript } from "@/lib/theme-script";
import "./globals.css";

// Replaces the root layout when it crashes, so it must bring its own <html>
// and the no-flash theme script, or the error shell would ignore dark mode.
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-full">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* React strips <html> attributes and skips inline scripts when this
            replaces the layout in the browser, so re-apply the theme here. */}
        <ThemeSync />
        <main className="paper-dots flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
          <h1 className="font-display text-4xl font-extrabold text-ink">Something went wrong</h1>
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-primary px-6 py-3 font-display font-bold text-primary-foreground"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
