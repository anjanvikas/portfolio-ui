import type { Metadata } from "next";

import { pageMetadata } from "@/lib/og";
import { InsideCover } from "@/components/site/about/inside-cover";
import {
  TESTIMONIALS_HEADING,
  TESTIMONIALS_HEADING_COLOR,
} from "@/components/site/about/content";
import { HighlightHeading } from "@/components/site/parts/highlight";
import { TestimonialsStrip } from "@/components/site/testimonials-strip";
import { fetchExperience, fetchProfile, fetchTestimonials } from "@/lib/api";

export const metadata: Metadata = pageMetadata({
  title: "About — Anjan Vikas Reddy",
  description:
    "Background, work history, and what people I've worked with have to say.",
  path: "/about",
});

export default async function AboutPage() {
  // All three feeds are ISR (60s); admin edits land within one revalidate
  // window without a rebuild.
  const [profile, experience, testimonials] = await Promise.all([
    fetchProfile(),
    fetchExperience(),
    fetchTestimonials(),
  ]);

  return (
    <>
      <section className="mx-auto w-full max-w-[1200px] px-4 pt-8 pb-10 sm:px-6 md:pt-14">
        <InsideCover profile={profile} experience={experience} />
      </section>

      {testimonials.length > 0 ? (
        <section className="mx-auto w-full max-w-[1200px] overflow-x-clip px-4 pt-6 pb-20 sm:px-6 md:pt-10 md:pb-24">
          <HighlightHeading
            color={TESTIMONIALS_HEADING_COLOR}
            className="text-[32px] leading-[1.15] md:text-[44px]"
          >
            {TESTIMONIALS_HEADING}
          </HighlightHeading>
          <div className="mt-10">
            <TestimonialsStrip items={testimonials} />
          </div>
        </section>
      ) : null}
    </>
  );
}
