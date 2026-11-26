"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bold, Code, FileUp, Heading, Image as ImageIcon, Italic, Quote } from "lucide-react";

import { EditorBar, TitleSlugRow } from "@/components/admin/editor-chrome";
import { Field, fieldCls } from "@/components/admin/field";
import { ImagePicker } from "@/components/admin/image-picker";
import { TagInput } from "@/components/admin/tag-input";
import { ErrorNote } from "@/components/admin/workbench";
import { PostSheet } from "@/components/site/blog/post-sheet";
import { Markdown } from "@/components/site/markdown/markdown";
import { PillButton } from "@/components/site/parts/pill-button";
import { convertDocx } from "@/lib/admin-assets";
import {
  ApiError,
  UNAUTHORIZED,
  type AdminPost,
  type AdminSeries,
  type FieldErrors,
  type PostInput,
  createPost,
  createSeries,
  fetchAdminSeries,
  fetchAdminTags,
  publishPost,
  updatePost,
} from "@/lib/admin-posts";
import { cn, slugify } from "@/lib/utils";

const EXCERPT_MAX = 220;

export function PostEditor({ initial }: { initial?: AdminPost }) {
  const router = useRouter();

  // ---- form state --------------------------------------------------------
  const [id, setId] = useState<string | null>(initial?.id ?? null);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  // Once the slug is edited by hand it stops tracking the title (wireframe §
  // Title row). A loaded post is treated as already hand-set.
  const [slugLocked, setSlugLocked] = useState(Boolean(initial));
  const [slugEditing, setSlugEditing] = useState(false);
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [coverUrl, setCoverUrl] = useState(initial?.cover_url ?? "");
  const [seriesId, setSeriesId] = useState<string | null>(initial?.series_id ?? null);
  const [seriesOrder, setSeriesOrder] = useState<number>(initial?.series_order ?? 1);
  const [newSeriesMode, setNewSeriesMode] = useState(false);
  const [newSeriesName, setNewSeriesName] = useState("");
  const [creatingSeries, setCreatingSeries] = useState(false);
  const [seriesError, setSeriesError] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);

  const [status, setStatus] = useState(initial?.status ?? "draft");
  const [publishedAt, setPublishedAt] = useState<string | null>(
    initial?.published_at ?? null,
  );

  // ---- selectors data ----------------------------------------------------
  const [seriesList, setSeriesList] = useState<AdminSeries[]>([]);
  const [allTags, setAllTags] = useState<string[]>([]);

  // ---- ui state ----------------------------------------------------------
  const [saving, setSaving] = useState<null | "draft" | "publish">(null);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  // Serialised form at load / last save; "Unsaved changes" means it differs.
  const [snapshot, setSnapshot] = useState(() => JSON.stringify(buildInput()));

  const bodyRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const [s, t] = await Promise.all([fetchAdminSeries(), fetchAdminTags()]);
        setSeriesList(s);
        setAllTags(t);
      } catch (err) {
        if (err instanceof ApiError && err.message === UNAUTHORIZED) {
          router.replace("/admin/login");
        }
        // Non-fatal: the editor still works without the selector data.
      }
    })();
  }, [router]);

  function buildInput(): PostInput {
    return {
      title: title.trim(),
      slug: slug.trim(),
      excerpt: excerpt.trim(),
      body,
      cover_url: coverUrl.trim(),
      series_id: seriesId,
      series_order: seriesId ? seriesOrder : null,
      tags,
    };
  }

  // Persists current state. Returns the saved post, or null on error (after
  // surfacing it). Used by both "Save draft" and "Publish".
  async function persist(kind: "draft" | "publish"): Promise<AdminPost | null> {
    setSaving(kind);
    setError(null);
    setFieldErrors({});
    try {
      const input = buildInput();
      const saved = id ? await updatePost(id, input) : await createPost(input);
      applySaved(saved);
      setSnapshot(JSON.stringify({ ...input, slug: saved.slug, tags: saved.tags }));
      if (!id) {
        // First save of a new post: swap the URL to the edit route so reloads
        // and further saves target the same record (without a full nav).
        window.history.replaceState(null, "", `/admin/posts/${saved.id}`);
      }
      return saved;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setSaving(null);
    }
  }

  async function handleCreateSeries() {
    const name = newSeriesName.trim();
    if (!name) return;
    setCreatingSeries(true);
    setSeriesError(null);
    try {
      const created = await createSeries({ name });
      setSeriesList((list) => [...list, created].sort((a, b) => a.name.localeCompare(b.name)));
      setSeriesId(created.id);
      setSeriesOrder(1);
      setNewSeriesMode(false);
      setNewSeriesName("");
      setSavedNote(null);
    } catch (err) {
      if (err instanceof ApiError && err.message === UNAUTHORIZED) {
        router.replace("/admin/login");
        return;
      }
      setSeriesError(err instanceof ApiError ? err.message : "Couldn't create series");
    } finally {
      setCreatingSeries(false);
    }
  }

  function applySaved(saved: AdminPost) {
    setId(saved.id);
    setSlug(saved.slug);
    setStatus(saved.status);
    setPublishedAt(saved.published_at);
    setTags(saved.tags);
    setSavedNote(`Saved ${new Date().toLocaleTimeString()}`);
  }

  function handleError(err: unknown) {
    if (err instanceof ApiError) {
      if (err.message === UNAUTHORIZED) {
        router.replace("/admin/login");
        return;
      }
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      setError(err.message);
      return;
    }
    setError(err instanceof Error ? err.message : "Something went wrong");
  }

  async function onSaveDraft() {
    await persist("draft");
  }

  async function onPublish() {
    const saved = await persist("publish");
    if (!saved) return;
    setSaving("publish");
    try {
      const published = await publishPost(saved.id);
      applySaved(published);
      setSavedNote("Published");
    } catch (err) {
      handleError(err);
    } finally {
      setSaving(null);
    }
  }

  // ---- markdown toolbar --------------------------------------------------
  function wrapSelection(before: string, after = before) {
    const el = bodyRef.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e, value } = el;
    const selected = value.slice(s, e);
    const next = value.slice(0, s) + before + selected + after + value.slice(e);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = s + before.length;
      el.selectionEnd = e + before.length;
    });
  }
  function prefixLine(prefix: string) {
    const el = bodyRef.current;
    if (!el) return;
    const { selectionStart: s, value } = el;
    const lineStart = value.lastIndexOf("\n", s - 1) + 1;
    setBody(value.slice(0, lineStart) + prefix + value.slice(lineStart));
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = s + prefix.length;
    });
  }
  function insertAtCursor(text: string) {
    const el = bodyRef.current;
    if (!el) {
      // No focus yet (e.g. picking a cover) — append to the end.
      setBody((b) => (b ? `${b}\n${text}` : text));
      setSavedNote(null);
      return;
    }
    const { selectionStart: s, selectionEnd: e, value } = el;
    const next = value.slice(0, s) + text + value.slice(e);
    setBody(next);
    setSavedNote(null);
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = s + text.length;
    });
  }

  // ---- image picker + docx import ----------------------------------------
  // picker mode decides what a chosen asset URL does: insert into the body or
  // become the cover image.
  const [picker, setPicker] = useState<null | "body" | "cover">(null);
  const [importing, setImporting] = useState(false);
  const docxRef = useRef<HTMLInputElement>(null);

  function onPickAsset(url: string, alt: string) {
    if (picker === "cover") {
      setCoverUrl(url);
      setSavedNote(null);
    } else {
      // SCRUM-83 — alt comes from the picker's alt-prompt step; an empty
      // string is a valid decorative-image choice.
      insertAtCursor(`![${alt}](${url})`);
    }
    setPicker(null);
  }

  async function onImportDocx(file: File | undefined) {
    if (!file) return;
    setImporting(true);
    setError(null);
    try {
      const markdown = await convertDocx(file);
      insertAtCursor(body.trim() ? `\n\n${markdown}` : markdown);
    } catch (err) {
      if (err instanceof ApiError && err.message === UNAUTHORIZED) {
        router.replace("/admin/login");
        return;
      }
      setError(err instanceof Error ? err.message : "Conversion failed");
    } finally {
      setImporting(false);
    }
  }

  const dirty = JSON.stringify(buildInput()) !== snapshot;
  const err = (k: keyof PostInput) => fieldErrors[k];
  const invalid = (k: keyof PostInput, id: string) => ({
    "aria-invalid": err(k) ? (true as const) : undefined,
    "aria-describedby": err(k) ? `${id}-error` : undefined,
  });

  return (
    <div className="flex min-h-[calc(100vh-1px)] flex-col bg-paper">
      <EditorBar
        section="Posts"
        sectionHref="/admin/posts"
        isNew={!id}
        saving={saving}
        dirty={dirty}
        savedNote={savedNote}
        status={status}
        viewHref={`/blog/${slug}`}
        onSaveDraft={onSaveDraft}
        onPublish={onPublish}
      />

      {error && (
        <div className="px-5 pt-4 md:px-8">
          <ErrorNote>{error}</ErrorNote>
        </div>
      )}

      <TitleSlugRow
        kind="post"
        title={title}
        slug={slug}
        slugEditing={slugEditing}
        status={status}
        publishedAt={publishedAt}
        titleError={err("title")}
        slugError={err("slug")}
        onTitle={(v) => {
          setTitle(v);
          // Slug tracks the title until the author edits it by hand.
          if (!slugLocked) setSlug(slugify(v));
          setSavedNote(null);
        }}
        onSlug={(v) => {
          setSlug(v);
          setSlugLocked(true);
          setSavedNote(null);
        }}
        onSlugEditing={setSlugEditing}
      />

      {/* Three columns: metadata | editor | preview */}
      <div className="grid flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-[320px_1fr_1fr] md:p-6">
        {/* Metadata panel */}
        <aside
          aria-label="Post metadata"
          className="space-y-5 rounded-card border border-ink/15 bg-sheet p-5 shadow-paper"
        >
          <Field label="Series" htmlFor="post-series" error={seriesError ?? undefined}>
            <select
              id="post-series"
              value={newSeriesMode ? "__new__" : seriesId ?? ""}
              onChange={(e) => {
                if (e.target.value === "__new__") {
                  setNewSeriesMode(true);
                  setSeriesError(null);
                  return;
                }
                setSeriesId(e.target.value || null);
                setSavedNote(null);
              }}
              className={fieldCls(false, { mono: true })}
            >
              <option value="">None</option>
              {seriesList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
              <option value="__new__">+ New series…</option>
            </select>
            {newSeriesMode && (
              <div className="mt-2 space-y-2">
                <label htmlFor="post-new-series" className="sr-only">
                  New series name
                </label>
                <input
                  id="post-new-series"
                  autoFocus
                  value={newSeriesName}
                  onChange={(e) => setNewSeriesName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleCreateSeries();
                    }
                  }}
                  placeholder="New series name"
                  aria-invalid={seriesError ? true : undefined}
                  aria-describedby={seriesError ? "post-series-error" : undefined}
                  className={fieldCls(false, { mono: true })}
                />
                <div className="flex gap-2">
                  <PillButton
                    still
                    size="sm"
                    onClick={handleCreateSeries}
                    disabled={creatingSeries || !newSeriesName.trim()}
                  >
                    {creatingSeries ? "Creating…" : "Create"}
                  </PillButton>
                  <PillButton
                    still
                    size="sm"
                    variant="secondary"
                    className="border border-ink/30"
                    onClick={() => {
                      setNewSeriesMode(false);
                      setNewSeriesName("");
                      setSeriesError(null);
                    }}
                  >
                    Cancel
                  </PillButton>
                </div>
              </div>
            )}
            {seriesId && (
              <div className="mt-2 flex items-center gap-2 text-sm text-pencil">
                <label htmlFor="post-series-order" className="font-mono text-xs font-semibold text-ink">
                  Part
                </label>
                <input
                  id="post-series-order"
                  type="number"
                  min={1}
                  value={seriesOrder}
                  onChange={(e) => {
                    setSeriesOrder(Math.max(1, Number(e.target.value) || 1));
                    setSavedNote(null);
                  }}
                  className={cn(fieldCls(false, { mono: true }), "w-20")}
                />
              </div>
            )}
          </Field>

          <Field label="Tags" htmlFor="post-tags">
            <TagInput
              id="post-tags"
              tags={tags}
              suggestions={allTags}
              placeholder="Type to autocomplete"
              onChange={(t) => {
                setTags(t);
                setSavedNote(null);
              }}
            />
          </Field>

          <Field label="Cover image URL" htmlFor="post-cover" error={err("cover_url")}>
            <div className="flex gap-2">
              <input
                id="post-cover"
                value={coverUrl}
                onChange={(e) => {
                  setCoverUrl(e.target.value);
                  setSavedNote(null);
                }}
                placeholder="https://…"
                {...invalid("cover_url", "post-cover")}
                className={fieldCls(err("cover_url"), { mono: true })}
              />
              <PillButton
                still
                size="sm"
                variant="secondary"
                className="shrink-0 self-start border border-ink/30"
                onClick={() => setPicker("cover")}
              >
                Pick
              </PillButton>
            </div>
          </Field>

          <Field label="Excerpt" htmlFor="post-excerpt" error={err("excerpt")}>
            <textarea
              id="post-excerpt"
              value={excerpt}
              onChange={(e) => {
                setExcerpt(e.target.value.slice(0, EXCERPT_MAX));
                setSavedNote(null);
              }}
              rows={3}
              placeholder="Card subtitle + meta description."
              {...invalid("excerpt", "post-excerpt")}
              className={cn(fieldCls(err("excerpt")), "resize-none leading-snug")}
            />
            <p className="mt-1 text-right font-mono text-xs text-pencil">
              {excerpt.length}/{EXCERPT_MAX}
            </p>
          </Field>
        </aside>

        {/* Editor pane */}
        <section
          aria-label="Body"
          className="flex min-w-0 flex-col rounded-card border border-ink/15 bg-sheet shadow-paper"
        >
          <div
            role="toolbar"
            aria-label="Formatting"
            className="flex items-center gap-1 border-b border-rule-blue px-3 py-2"
          >
            <ToolbarBtn label="Bold" onClick={() => wrapSelection("**")}>
              <Bold className="h-4 w-4" aria-hidden="true" />
            </ToolbarBtn>
            <ToolbarBtn label="Italic" onClick={() => wrapSelection("_")}>
              <Italic className="h-4 w-4" aria-hidden="true" />
            </ToolbarBtn>
            <ToolbarBtn label="Heading" onClick={() => prefixLine("## ")}>
              <Heading className="h-4 w-4" aria-hidden="true" />
            </ToolbarBtn>
            <ToolbarBtn label="Inline code" onClick={() => wrapSelection("`")}>
              <Code className="h-4 w-4" aria-hidden="true" />
            </ToolbarBtn>
            <ToolbarBtn label="Quote" onClick={() => prefixLine("> ")}>
              <Quote className="h-4 w-4" aria-hidden="true" />
            </ToolbarBtn>
            <ToolbarBtn label="Insert image" onClick={() => setPicker("body")}>
              <ImageIcon className="h-4 w-4" aria-hidden="true" />
            </ToolbarBtn>
            <div className="ml-auto">
              <ToolbarBtn
                label={importing ? "Converting…" : "Import .docx"}
                onClick={() => docxRef.current?.click()}
                disabled={importing}
              >
                <FileUp className="h-4 w-4" aria-hidden="true" />
              </ToolbarBtn>
            </div>
            <input
              ref={docxRef}
              type="file"
              accept=".docx"
              tabIndex={-1}
              aria-hidden="true"
              className="hidden"
              onChange={(e) => {
                onImportDocx(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>
          <label htmlFor="post-body" className="sr-only">
            Body (markdown)
          </label>
          <textarea
            id="post-body"
            ref={bodyRef}
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              setSavedNote(null);
            }}
            placeholder="# Write your post in markdown…"
            spellCheck
            {...invalid("body", "post-body")}
            className="min-h-[60vh] flex-1 resize-none rounded-b-card border-0 bg-sheet px-5 py-4 font-mono text-sm leading-relaxed text-ink caret-ink transition-colors placeholder:text-pencil focus-visible:bg-highlight-yellow/10"
          />
          {err("body") && (
            <p id="post-body-error" className="px-5 pb-3 font-mono text-xs text-pen-red">
              {err("body")}
            </p>
          )}
        </section>

        {/* Preview pane: the real blog reading sheet and renderer (no drift) */}
        <section aria-label="Preview" className="min-w-0 overflow-x-clip">
          <h2 className="mb-3 font-mono text-xs text-pencil">Preview</h2>
          {body.trim() ? (
            <PostSheet compact>
              <Markdown density="reading" body={body} />
            </PostSheet>
          ) : (
            <p className="text-pencil">Nothing to preview yet.</p>
          )}
        </section>
      </div>

      <ImagePicker
        open={picker !== null}
        onClose={() => setPicker(null)}
        onSelect={onPickAsset}
        withAltPrompt={picker === "body"}
      />
    </div>
  );
}

function ToolbarBtn({
  label,
  onClick,
  children,
  disabled = false,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <PillButton
      still
      size="sm"
      variant="secondary"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="h-8 w-8 border border-ink/20 px-0 py-0"
    >
      {children}
    </PillButton>
  );
}
