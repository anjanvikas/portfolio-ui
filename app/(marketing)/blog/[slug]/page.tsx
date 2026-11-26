import type { Metadata } from "next";

import { defaultOGImage } from "@/lib/og";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BACK_LABEL, TLDR_PREFIX } from "@/components/site/blog/content";
import { PostAside } from "@/components/site/blog/post-aside";
import { PostNav } from "@/components/site/blog/post-nav";
import { PostSheet } from "@/components/site/blog/post-sheet";
import { extractHeadings } from "@/components/site/markdown/headings";
import { Markdown } from "@/components/site/markdown/markdown";
import { PostTocMobile } from "@/components/site/post-toc";
import { fetchPost, fetchPosts, fetchSeries, type SeriesDetail } from "@/lib/api";
import { postMonthYear } from "@/lib/posts";
import { uniqueTags } from "@/lib/projects";
import { withTilt } from "@/lib/tilt";

// ISR: rebuild each post at most once per 60s (SCRUM-62).
export const revalidate = 60;

// Pre-render a static page per published post at build time.
export async function generateStaticParams() {
  const posts = await fetchPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  props: PageProps<"/blog/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await fetchPost(slug);
  if (!post) return { title: "Post not found" };

  const title = `${post.title} — Anjan Vikas Reddy`;
  // Per-post OG image is generated at publish (SCRUM-69). Fall back to the
  // site-wide homepage card when a post's image isn't ready (e.g. generation
  // failed at publish and the lazy /og-image regen hasn't been hit yet).
  const ogImage = post.og_image_url || defaultOGImage();

  return {
    title,
    description: post.excerpt,
    openGraph: {
      type: "article",
      title,
      description: post.excerpt,
      url: `/blog/${post.slug}`,
      publishedTime: post.published_at,
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: post.excerpt,
      images: [ogImage],
    },
  };
}

// The series card is decoration: if the series fetch fails the page still renders.
async function loadSeries(slug: string | undefined): Promise<SeriesDetail | null> {
  if (!slug) return null;
  try {
    return await fetchSeries(slug);
  } catch {
    return null;
  }
}

export default async function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = await fetchPost(slug);
  if (!post) notFound();

  const series = await loadSeries(post.series?.slug);
  const headings = extractHeadings(post.body);
  const tags = uniqueTags(post.tags);
  const excerpt = post.excerpt.trim();
  const monthYear = postMonthYear(post.published_at);

  return (
    <div id="top" className="mx-auto w-full max-w-[1200px] px-4 pt-5 pb-24 sm:px-6 md:pt-12">
      <Link
        href="/blog"
        className="font-mono text-[13px] text-pencil hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        &larr; {BACK_LABEL}
      </Link>

      <div className="mt-3 empty:hidden md:mt-4">
        <PostTocMobile headings={headings} />
      </div>

      <div className="mt-4 flex flex-wrap items-start gap-10 md:mt-6">
        <div className="min-w-0 flex-[999_1_620px]">
          <PostSheet>
            <p className="flex flex-wrap items-center gap-2.5 font-mono text-[13px] text-pencil">
              {post.series && (
                <span className="rounded-full border-[1.5px] border-line bg-highlight-pink on-color px-2.5 py-0.5 text-ink md:py-1">
                  {post.series_part_count > 0
                    ? `Series · part ${post.series.order} of ${post.series_part_count}`
                    : `Series · part ${post.series.order}`}
                </span>
              )}
              <span>
                <time dateTime={post.published_at}>{monthYear}</time>
                {` · ${post.reading_time_mins} min read`}
              </span>
            </p>
            <h1 className="mt-4 font-body text-[34px] leading-[1.12] font-semibold tracking-[-0.01em] md:text-[52px]">
              {post.title}
            </h1>
            {excerpt && (
              <p
                style={withTilt(-1)}
                className="mt-4 origin-left rotate-(--tilt) font-hand text-[26px] leading-tight text-pencil"
              >
                {TLDR_PREFIX}
                {excerpt}
              </p>
            )}
            {tags.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border-[1.5px] border-line bg-sheet px-2.5 py-0.5 font-mono text-xs"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-8 md:mt-9">
              <Markdown density="reading" body={post.body} />
            </div>
          </PostSheet>

          {post.series && <PostNav prev={post.prev} next={post.next} />}
        </div>

        <PostAside headings={headings} series={series} currentSlug={post.slug} />
      </div>
    </div>
  );
}
