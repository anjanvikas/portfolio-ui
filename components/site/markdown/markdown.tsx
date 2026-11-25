import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";

import { rehypeAlerts, rehypeHeadingIds } from "./alerts";
import { COMPACT_COMPONENTS, READING_COMPONENTS, type Density } from "./components";

// The single markdown pipeline (SCRUM-110): react-markdown + remark-gfm +
// rehype-highlight, used by /blog/[slug] and the admin editor preview
// (`reading`, rule-aligned) and by project case studies and the About bio
// (`compact`, unruled). Server component: the highlighter runs at render time;
// only Mermaid and the copy button hydrate.
//
// `reading` must sit inside an `overflow-clip` ruled sheet that sets --rule.
// Returns null for a blank body so a missing CMS section produces no empty
// wrapper. experience-timeline.tsx keeps its own compact map until SCRUM-111.
export function Markdown({ body, density }: { body: string; density: Density }) {
  if (!body.trim()) return null;
  const content = (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeHeadingIds, rehypeAlerts, [rehypeHighlight, { ignoreMissing: true, detect: true }]]}
      components={density === "reading" ? READING_COMPONENTS : COMPACT_COMPONENTS}
    >
      {body}
    </ReactMarkdown>
  );
  if (density === "reading") {
    return (
      <div className="max-w-[680px] font-body text-[18px] text-ink-body [--md-top:0px] md:text-[21px]">
        {content}
      </div>
    );
  }
  return <section className="mt-12 [--md-top:24px] first:mt-0 md:mt-16">{content}</section>;
}
