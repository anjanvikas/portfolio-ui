import { Navbar } from "@/components/site/navbar";
import { SiteFooter } from "@/components/site/site-footer";

// Layout for the public marketing routes (home, blog, projects, about,
// contact). Carries the notebook nav + footer on the dot-grid desk. Admin
// routes live outside this group so they don't inherit the public chrome.
export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="paper-dots flex min-h-full flex-1 flex-col">
      <a
        href="#main"
        className="sr-only rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col focus:outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
