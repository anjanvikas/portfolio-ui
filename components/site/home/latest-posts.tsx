import type { PostCard } from "@/lib/api";
import { HighlightHeading } from "../parts/highlight";
import { PostIndexCard } from "../blog/post-index-card";
import { PillButton } from "../parts/pill-button";
import { HomeSection } from "./section";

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
            <PostIndexCard post={post} number={String(i + 1).padStart(2, "0")} variant="home" />
          </li>
        ))}
      </ol>
    </HomeSection>
  );
}
