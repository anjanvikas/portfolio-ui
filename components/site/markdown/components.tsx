import Image from "next/image";
import Link from "next/link";
import type { Components } from "react-markdown";

import { CodeBlock } from "@/components/site/code-block";
import { Mermaid } from "@/components/site/mermaid";
import { Highlight } from "@/components/site/parts/highlight";
import { isRealAssetUrl } from "@/lib/assets";
import { isExternal, safeHref } from "@/lib/links";
import { httpUrl } from "@/lib/projects";
import { cn } from "@/lib/utils";

import { Tape } from "@/components/site/parts/tape";
import { ALERT_STYLE, type AlertKind, type HastNode } from "./alerts";

export type Density = "reading" | "compact";

// Mirrors the remotePatterns hostnames in next.config.ts. Body images that
// land on one of these hosts came from the R2 uploader and can safely go
// through the Next image optimizer; anything else (a pasted external URL)
// falls back to a plain <img> since the optimizer would reject an
// unlisted host.
const OPTIMIZABLE_IMAGE_HOSTS = [/\.r2\.dev$/, /\.r2\.cloudflarestorage\.com$/];

function isOptimizableImageSrc(src: string): boolean {
  try {
    const { hostname } = new URL(src);
    return OPTIMIZABLE_IMAGE_HOSTS.some((pattern) => pattern.test(hostname));
  } catch {
    return false;
  }
}

function nodeText(node: HastNode | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(nodeText).join("");
}

// True when an <img> sits anywhere in the subtree (a linked image is <a><img>).
function containsImage(node: HastNode | undefined): boolean {
  return (node?.children ?? []).some(
    (c) => (c.type === "element" && c.tagName === "img") || containsImage(c),
  );
}

function langFromClass(className: unknown): string {
  const cls = Array.isArray(className) ? className.join(" ") : String(className ?? "");
  const m = /language-([\w-]+)/.exec(cls);
  return m ? m[1] : "";
}

// Reading density: text blocks carry `md-ruled` (see globals.css) so every line
// rests on the sheet's rule; non-text blocks sit between them with a bottom
// margin of one rule. Compact density: ordinary unruled prose (project case
// studies, About bio).
const R = "md-ruled leading-(--rule)";

export function buildComponents(density: Density): Components {
  const reading = density === "reading";

  const text = {
    p: reading ? `${R} font-body` : "mt-5 font-body text-[17px] leading-[1.7] text-ink md:text-lg",
    list: reading
      ? `${R} pl-7 font-body`
      : "mt-5 space-y-2 pl-6 font-body text-[17px] leading-[1.7] text-ink md:text-lg",
    h2: reading
      ? `${R} scroll-mt-24 pt-(--rule) font-display text-[26px] font-extrabold md:text-[30px]`
      : "mt-14 scroll-mt-28 font-display text-2xl leading-tight font-extrabold text-ink first:mt-0 md:text-3xl",
    h3: reading
      ? `${R} font-display text-[20px] font-bold md:text-[22px]`
      : "mt-10 font-display text-lg leading-tight font-bold text-ink md:text-xl",
    block: reading ? "mt-(--md-top) mb-(--rule)" : "mt-6",
  };

  return {
    h2({ id, children }) {
      // remark-gfm's footnote heading is visually hidden.
      if (id === "footnote-label") {
        return (
          <h2 id={id} className="sr-only">
            {children}
          </h2>
        );
      }
      // id comes from rehypeHeadingIds (shared with the TOC).
      return (
        <h2 id={id} className={text.h2}>
          {children}
        </h2>
      );
    },
    h3: ({ children }) => <h3 className={text.h3}>{children}</h3>,
    p: ({ node, children }) => {
      // react-markdown wraps a markdown image in <p>, but our img override emits
      // a block <figure>: invalid inside <p> and a hydration error. When the
      // paragraph contains an image, render a <div> with the same classes. We read
      // the HAST node; the React children's .type is the img override fn, never
      // the string "img".
      const hasImage = containsImage(node as HastNode);
      // An image paragraph is a non-text block: the figure carries its own spacing.
      if (hasImage) return <div className={reading ? "" : text.p}>{children}</div>;
      return <p className={text.p}>{children}</p>;
    },
    ul: ({ children }) => (
      <ul className={cn(text.list, "list-disc marker:text-pencil")}>
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className={cn(text.list, "list-decimal marker:font-bold marker:text-pencil")}>
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="pl-1">{children}</li>,
    section: ({ children, ...props }) => {
      const isFootnotes = "data-footnotes" in props;
      if (!isFootnotes) return <section>{children}</section>;
      return (
        <section className={cn(reading ? "mt-0 mb-0" : "mt-10", "border-t-0")}>
          <p className="font-hand text-[26px] leading-(--rule) text-pencil">side notes</p>
          <div className="font-body text-[16px] md:text-[17px]">{children}</div>
        </section>
      );
    },
    sup: ({ children }) => (
      <sup className="relative top-[-0.45em] align-baseline font-hand text-[1.15em] leading-[0] text-pen-red">
        {children}
      </sup>
    ),
    strong: ({ children }) => (
      <strong className="font-semibold">
        <Highlight color="yellow" className="px-0.5">
          {children}
        </Highlight>
      </strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
    blockquote: (props) => {
      const kind = (props as Record<string, unknown>)["data-alert"] as AlertKind | undefined;
      const style = ALERT_STYLE[kind ?? "plain"];
      return (
        <blockquote
          className={cn(
            "md-callout relative rounded-[3px] px-[22px] py-[18px] font-body text-ink shadow-note",
            style.bg,
            reading ? "mt-(--md-top) mb-(--rule) leading-(--rule)" : "mt-6 leading-[1.7]",
          )}
        >
          <Tape
            color={style.tape}
            tilt={-2}
            size="sm"
            className="absolute -top-3 left-1/2 -translate-x-1/2"
          />
          {style.label && (
            <p className="font-hand text-[26px] leading-none text-pencil">{style.label}</p>
          )}
          {props.children}
        </blockquote>
      );
    },
    a: ({ href, children, ...props }) => {
      const p = props as Record<string, unknown>;
      if (p["data-footnote-ref"] !== undefined || p["data-footnote-backref"] !== undefined) {
        return (
          <a href={href} className="text-pen-red no-underline hover:underline">
            {children}
          </a>
        );
      }
      const safe = safeHref(href);
      // Unsafe or empty target: keep the words, drop the link.
      if (!safe) return <>{children}</>;
      const cls =
        "underline decoration-pen-blue decoration-wavy underline-offset-[5px] hover:text-pen-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";
      if (isExternal(safe)) {
        return (
          <a href={safe} target="_blank" rel="noopener noreferrer" className={cls}>
            {children}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        );
      }
      if (safe.startsWith("/")) {
        return (
          <Link href={safe} className={cls}>
            {children}
          </Link>
        );
      }
      return (
        <a href={safe} className={cls}>
          {children}
        </a>
      );
    },
    code: ({ className, children }) =>
      className ? (
        <code className={className}>{children}</code>
      ) : (
        <code className="rounded-[3px] border-[1.5px] border-line bg-paper px-1 font-mono text-[0.85em] leading-[0] text-ink">
          {children}
        </code>
      ),
    pre: ({ node, children }) => {
      const codeNode = (node as HastNode)?.children?.[0];
      const lang = langFromClass(codeNode?.properties?.className);
      const raw = nodeText(codeNode);
      if (lang === "mermaid") {
        return <Mermaid chart={raw} />;
      }
      return (
        <CodeBlock language={lang} raw={raw}>
          {children}
        </CodeBlock>
      );
    },

    // Framed inline image with a handwritten caption. Only real http(s) assets
    // render; a seeded example.com stub or a non-http src shows nothing broken
    // (the alt text survives as a caption).
    img: ({ src, alt, title }) => {
      const caption = (typeof title === "string" && title) || alt || "";
      const url = typeof src === "string" ? httpUrl(src) : "";
      if (!url || !isRealAssetUrl(url)) {
        return caption ? (
          <span
            className={cn(
              "block font-hand text-xl leading-snug text-pencil",
              reading ? "mt-(--md-top) mb-(--rule)" : "mt-4",
            )}
          >
            {caption}
          </span>
        ) : null;
      }
      const imgClassName =
        "block h-auto max-h-[640px] w-full rounded-[4px] border-[1.5px] border-line bg-polaroid p-(--plate-pad) object-contain";
      return (
        <figure className={cn("mx-0 mb-(--rule)", reading ? "mt-(--md-top)" : "mt-6")}>
          {isOptimizableImageSrc(url) ? (
            <Image
              src={url}
              alt={alt ?? ""}
              width={1600}
              height={900}
              sizes="(min-width: 768px) 680px, calc(100vw - 48px)"
              className={imgClassName}
            />
          ) : (
            // Pasted external URL: the optimizer's host allowlist would reject it.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={url}
              alt={alt ?? ""}
              loading="lazy"
              decoding="async"
              className={imgClassName}
            />
          )}
          {caption ? (
            <figcaption className="mt-2 font-hand text-xl leading-snug text-pencil">
              {caption}
            </figcaption>
          ) : null}
        </figure>
      );
    },

    // GFM table: ink-bordered, mono header on sky, rule-blue row lines. Scrolls
    // inside its own wrapper, never the page.
    table: ({ children }) => (
      <div
        className={cn(
          "w-full overflow-x-auto rounded-[6px] border-[1.5px] border-line bg-sheet",
          text.block,
        )}
      >
        <table className="w-full min-w-[480px] border-collapse font-body text-sm leading-snug text-ink md:text-base">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => <thead className="bg-table-head">{children}</thead>,
    tbody: ({ children }) => <tbody>{children}</tbody>,
    tr: ({ children }) => <tr className="border-b border-rule-blue last:border-b-0">{children}</tr>,
    th: ({ children, style }) => (
      <th
        style={style}
        className="px-3 py-2 text-left font-mono text-xs font-medium md:text-sm"
      >
        {children}
      </th>
    ),
    td: ({ children, style }) => (
      <td style={style} className="px-3 py-2 align-top">
        {children}
      </td>
    ),
  };
}

export const READING_COMPONENTS = buildComponents("reading");
export const COMPACT_COMPONENTS = buildComponents("compact");
