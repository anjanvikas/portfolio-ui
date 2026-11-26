import Link from "next/link";

import { fetchProfile, type SocialLink } from "@/lib/api";
import { tiltStyle } from "@/lib/tilt";
import { PillButton } from "./parts/pill-button";

const YEAR = 2026;

const SOCIAL_LABELS: Record<string, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  twitter: "Twitter",
  youtube: "YouTube",
  leetcode: "LeetCode",
};

function socialLabel(name: string): string {
  return SOCIAL_LABELS[name.toLowerCase()] ?? name;
}

// "Last page, signed" footer. Async server component; the profile fetch is
// cached and deduped with the homepage's own fetchProfile.
export async function SiteFooter() {
  let email = "";
  let links: SocialLink[] = [];
  try {
    const profile = await fetchProfile();
    email = profile.email;
    links = profile.social_links;
  } catch {
    // A profile fetch failure shouldn't blow up every page's footer.
  }

  const writeHref = email ? `mailto:${email}` : "/contact";

  return (
    <footer className="mx-auto w-full max-w-[1200px] px-4 pb-16 pt-14 md:px-6 md:pb-20 md:pt-[72px]">
      <div className="relative flex flex-wrap items-center justify-between gap-8 rounded-[18px] border border-cover-edge bg-cover p-8 text-cover-ink md:p-12">
        <div>
          <p className="font-hand text-[30px] text-highlight-yellow">
            you made it to the last page!
          </p>
          <h2 className="mt-1.5 font-display text-[32px] font-extrabold leading-[1.05] md:text-5xl">
            Let’s build something
            <br className="hidden md:block" /> worth writing about.
          </h2>
        </div>
        <div className="flex flex-col items-start gap-3.5">
          <PillButton
            variant="highlight"
            href={writeHref}
            className="focus-visible:outline-cover-ink"
          >
            Write to me
          </PillButton>
          <p
            className="rotate-(--tilt) font-hand text-[40px]"
            style={tiltStyle(-3)}
          >
            — Anjan
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 text-sm text-ink md:flex-row md:items-center md:justify-between">
        <p>© {YEAR} Anjan Vikas Reddy</p>
        {links.length > 0 && (
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {links.map((l) => (
              <li key={`${l.name}-${l.url}`}>
                <Link
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-2 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  {socialLabel(l.name)}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  );
}
