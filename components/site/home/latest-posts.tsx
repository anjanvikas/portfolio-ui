import type { PostCard } from "@/lib/api";
import { HighlightHeading } from "../parts/highlight";
import { IndexCard } from "../parts/index-card";
import { PillButton } from "../parts/pill-button";
import { HomeSection } from "./section";

const MONTH_YEAR = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function Meta({ post }: { post: PostCard }) {
  if (post.series) return <>{`${post.series.name} · part ${post.series.order}`}</>;
  return (
    <>
      <time dateTime={post.published_at}>
        {MONTH_YEAR.format(new Date(`${post.published_at}T00:00:00Z`))}
      </time>
      {` · ${post.reading_time_mins} min read`}
    </>
  );
}

// Renders nothing when there are no posts.
export function LatestPosts({ posts }: { posts: PostCard[] }) {
  if (posts.length === 0) return null;
  return (
    <HomeSection>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <HighlightHeading color="yellow">From the notebook</HighlightHeading>
        <PillButton variant="secondary" href="/blog">
          All writing →
        </PillButton>
      </div>
      <ol className="mt-9 flex flex-col gap-[18px]">
        {posts.slice(0, 3).map((post, i) => (
          <li key={post.slug}>
            <IndexCard
              href={`/blog/${post.slug}`}
              number={String(i + 1).padStart(2, "0")}
              stacked
              rule={32}
              className="flex flex-wrap items-baseline gap-x-7 gap-y-2.5 py-[22px]"
            >
              <span className="min-w-0 flex-[1_1_420px] font-body text-[26px]">
                {post.title}
              </span>
              <span className="font-mono text-[13px] text-pencil">
                <Meta post={post} />
              </span>
            </IndexCard>
          </li>
        ))}
      </ol>
    </HomeSection>
  );
}
