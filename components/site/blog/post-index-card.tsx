import type { PostCard } from "@/lib/api";
import { postMonthYear } from "@/lib/posts";
import { uniqueTags } from "@/lib/projects";
import { cn } from "@/lib/utils";
import { IndexCard } from "../parts/index-card";

function Meta({ post }: { post: PostCard }) {
  if (post.series) return <>{`${post.series.name} · part ${post.series.order}`}</>;
  return (
    <>
      <time dateTime={post.published_at}>{postMonthYear(post.published_at)}</time>
      {` · ${post.reading_time_mins} min read`}
    </>
  );
}

// One post as a numbered index card. `home` is the compact one-line variant used
// by the home page ("From the notebook"); `index` adds the excerpt and tags and
// tightens the margin on phones.
export function PostIndexCard({
  post,
  number,
  variant = "index",
}: {
  post: PostCard;
  number: string;
  variant?: "home" | "index";
}) {
  const index = variant === "index";
  const excerpt = post.excerpt.trim();
  const tags = uniqueTags(post.tags).slice(0, 4);
  return (
    <IndexCard
      href={`/blog/${post.slug}`}
      number={number}
      stacked
      rule={32}
      className={cn(
        "flex flex-wrap items-baseline gap-x-7 gap-y-2.5 py-[22px]",
        index && "max-sm:[--card-margin:52px]",
      )}
    >
      <span
        className={cn(
          "min-w-0 flex-[1_1_420px] font-body",
          index ? "text-[22px] sm:text-[26px]" : "text-[26px]",
        )}
      >
        {post.title}
      </span>
      <span className="font-mono text-[13px] text-pencil">
        <Meta post={post} />
      </span>
      {index && excerpt && (
        <span className="line-clamp-2 basis-full font-body text-[17px] text-pencil">
          {excerpt}
        </span>
      )}
      {index && tags.length > 0 && (
        <ul className="flex basis-full flex-wrap gap-x-1.5 font-mono text-xs leading-none">
          {tags.map((tag) => (
            <li
              key={tag}
              className="my-1 flex h-6 items-center rounded-full border-[1.5px] border-line bg-sheet px-2.5"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}
    </IndexCard>
  );
}
