import type { Metadata } from "next";

import {
  CONTACT_EYEBROW,
  CONTACT_HEADING,
  CONTACT_INTRO,
  SKIP_FORM_LABEL,
} from "@/components/site/contact/content";
import { pageMetadata } from "@/lib/og";
import { ContactForm } from "@/components/site/contact-form";
import { Highlight } from "@/components/site/parts/highlight";
import { PillButton } from "@/components/site/parts/pill-button";
import { fetchProfile } from "@/lib/api";
import { safeHref } from "@/lib/links";
import { httpUrl } from "@/lib/projects";

export const metadata: Metadata = pageMetadata({
  title: "Contact — Anjan Vikas Reddy",
  description:
    "Get in touch about roles, collaborations, or just to say hello.",
  path: "/contact",
});

export default async function ContactPage() {
  // ISR profile fetch (60s) -> form hydrates as a client island.
  const profile = await fetchProfile();

  const find = (key: string) =>
    profile.social_links.find((l) => l.name.toLowerCase() === key)?.url;
  const mail = profile.email ? safeHref(`mailto:${profile.email}`) : "";
  const links = [
    { label: "Email", href: mail, external: false },
    { label: "GitHub", href: httpUrl(find("github")), external: true },
    { label: "LinkedIn", href: httpUrl(find("linkedin")), external: true },
  ].filter((l) => l.href);

  return (
    <section className="mx-auto w-full max-w-[1040px] px-4 pt-8 pb-20 sm:px-6 md:pt-14 md:pb-24">
      <p className="font-hand text-[30px] leading-none text-pencil">{CONTACT_EYEBROW}</p>
      <h1 className="mt-1 font-display text-[46px] leading-[1.02] font-extrabold tracking-[-0.02em] text-ink md:text-[72px]">
        <Highlight className="-ml-2.5">{CONTACT_HEADING}</Highlight>
      </h1>
      <p className="mt-[18px] max-w-[560px] text-lg leading-[1.6] text-ink-body md:text-xl">
        {CONTACT_INTRO}
      </p>

      <div className="mt-8 md:mt-10">
        <ContactForm />
      </div>

      {links.length > 0 && (
        <div className="mt-12 flex flex-wrap items-center gap-x-4 gap-y-3.5 md:mt-16">
          <span className="font-hand text-[28px] text-pencil">{SKIP_FORM_LABEL}</span>
          {links.map((l) => (
            <PillButton
              key={l.label}
              variant="secondary"
              href={l.href}
              external={l.external}
              className="min-h-11"
            >
              {l.label}
            </PillButton>
          ))}
        </div>
      )}
    </section>
  );
}
