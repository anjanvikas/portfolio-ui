"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ExternalLink } from "lucide-react";

import { PillButton } from "@/components/site/parts/pill-button";
import { StatusBadge } from "@/components/admin/workbench";
import { fieldCls } from "@/components/admin/field";
import { cn } from "@/lib/utils";

// Shared by the post and project editors: sticky action bar and the
// title + slug row. Stateless; the editors own the state.

export function EditorBar({
  section,
  sectionHref,
  isNew,
  saving,
  dirty,
  savedNote,
  status,
  viewHref,
  onSaveDraft,
  onPublish,
}: {
  section: string;
  sectionHref: string;
  isNew: boolean;
  saving: null | "draft" | "publish";
  dirty: boolean;
  savedNote: string | null;
  status: string;
  viewHref: string;
  onSaveDraft: () => void;
  onPublish: () => void;
}) {
  return (
    <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-ink/15 bg-sheet px-4 py-2 sm:px-5 sm:py-3 md:px-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
        <Link
          href={sectionHref}
          className="text-pencil underline-offset-4 transition-colors hover:text-ink hover:underline"
        >
          {section}
        </Link>
        <span aria-hidden="true" className="text-pencil">
          /
        </span>
        <span className="font-semibold text-ink">{isNew ? "New" : "Editor"}</span>
      </nav>
      <div className="flex items-center gap-2 sm:gap-3">
        <span role="status" className="sr-only font-mono text-xs text-pencil sm:not-sr-only">
          {saving ? "Saving…" : dirty ? "Unsaved changes" : savedNote}
        </span>
        {status === "published" && (
          <PillButton
            href={viewHref}
            external
            still
            size="sm"
            variant="secondary"
            className="border border-ink/30"
          >
            <ExternalLink className="h-4 w-4 sm:hidden" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">View ↗</span>
          </PillButton>
        )}
        <PillButton
          still
          size="sm"
          variant="secondary"
          className="border border-ink/30"
          onClick={onSaveDraft}
          disabled={saving !== null}
        >
          Save draft
        </PillButton>
        <PillButton still size="sm" onClick={onPublish} disabled={saving !== null}>
          {status === "published" ? "Update" : "Publish"}
        </PillButton>
      </div>
    </header>
  );
}

export function TitleSlugRow({
  kind,
  title,
  slug,
  slugEditing,
  status,
  publishedAt,
  titleError,
  slugError,
  onTitle,
  onSlug,
  onSlugEditing,
}: {
  kind: "post" | "project";
  title: string;
  slug: string;
  slugEditing: boolean;
  status: "draft" | "published";
  publishedAt: string | null;
  titleError?: string;
  slugError?: string;
  onTitle: (v: string) => void;
  onSlug: (v: string) => void;
  onSlugEditing: (v: boolean) => void;
}) {
  const titleRef = useRef<HTMLTextAreaElement>(null);
  // Auto-grow: long titles wrap instead of truncating.
  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [title]);

  return (
    <div className="border-b border-ink/15 bg-sheet px-5 py-5 md:px-8">
      <label htmlFor="editor-title" className="sr-only">
        Title
      </label>
      <textarea
        id="editor-title"
        ref={titleRef}
        rows={1}
        value={title}
        onChange={(e) => onTitle(e.target.value.replace(/\n/g, " "))}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.preventDefault();
        }}
        placeholder={`Untitled ${kind}`}
        aria-invalid={titleError ? true : undefined}
        aria-describedby={titleError ? "editor-title-error" : undefined}
        className={cn(
          "block w-full resize-none overflow-hidden rounded-md border border-transparent bg-transparent px-2 py-1 font-display text-3xl font-bold leading-tight text-ink transition-colors placeholder:text-pencil focus-visible:border-ink focus-visible:bg-highlight-yellow/25 md:text-4xl",
          titleError && "border-pen-red",
        )}
      />
      {titleError && (
        <p id="editor-title-error" className="mt-1 px-2 font-mono text-xs text-pen-red">
          {titleError}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2">
        <div className="flex min-w-0 items-start gap-2 font-mono text-sm text-pencil">
          <span>Slug</span>
          {slugEditing ? (
            <>
              <label htmlFor="editor-slug" className="sr-only">
                Slug
              </label>
              <input
                id="editor-slug"
                value={slug}
                autoFocus
                onChange={(e) => onSlug(e.target.value)}
                onBlur={() => onSlugEditing(false)}
                aria-invalid={slugError ? true : undefined}
                aria-describedby={slugError ? "editor-slug-error" : undefined}
                className={cn(fieldCls(slugError, { mono: true }), "w-auto py-0.5")}
              />
            </>
          ) : (
            <button
              type="button"
              onClick={() => onSlugEditing(true)}
              className="rounded-sm text-left break-all text-ink underline decoration-dotted underline-offset-4 transition-colors hover:bg-highlight-yellow/40"
              title="Edit slug"
              aria-label={`Slug ${slug || "empty"}, edit`}
            >
              {slug || "—"}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={status} />
          {publishedAt && <span className="font-mono text-xs tabular-nums text-pencil">{publishedAt}</span>}
        </div>
      </div>
      {slugError && (
        <p id="editor-slug-error" className="mt-1 px-2 font-mono text-xs text-pen-red">
          {slugError}
        </p>
      )}
    </div>
  );
}
