import type { Metadata } from "next";

import {
  BLOG_ASIDE,
  BLOG_INTRO,
  BLOG_META_DESCRIPTION,
  BLOG_META_TITLE,
  BLOG_TITLE,
} from "@/components/site/blog/content";
import { pageMetadata } from "@/lib/og";
import { PostShelf } from "@/components/site/blog/post-shelf";
import { SeriesShelf } from "@/components/site/blog/series-shelf";
import { HighlightHeading } from "@/components/site/parts/highlight";
import { fetchPosts } from "@/lib/api";

// ISR: rebuild this page at most once per 60s (SCRUM-62, mirrors projects).
export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: BLOG_META_TITLE,
  description: BLOG_META_DESCRIPTION,
  path: "/blog",
});

export default async function BlogPage() {
  const posts = await fetchPosts(50);

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 pt-12 pb-24 sm:px-6">
      <p className="font-hand text-[26px] leading-none text-pencil">{BLOG_ASIDE}</p>
      <HighlightHeading as="h1" color="yellow" className="mt-3 text-4xl md:text-[56px]">
        {BLOG_TITLE}
      </HighlightHeading>
      <p className="mt-5 max-w-2xl font-body text-lg leading-relaxed text-pencil">{BLOG_INTRO}</p>

      <SeriesShelf posts={posts} />

      <div className="mt-10">
        <PostShelf posts={posts} />
      </div>
    </div>
  );
}
