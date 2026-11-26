"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Image as ImageIcon } from "lucide-react";

import { EditorBar, TitleSlugRow } from "@/components/admin/editor-chrome";
import { Field, fieldCls } from "@/components/admin/field";
import { ImagePicker } from "@/components/admin/image-picker";
import { TagInput } from "@/components/admin/tag-input";
import { ErrorNote } from "@/components/admin/workbench";
import { PillButton } from "@/components/site/parts/pill-button";
import {
  ApiError,
  UNAUTHORIZED,
  type AdminProject,
  type ProjectInput,
  createProject,
  publishProject,
  updateProject,
} from "@/lib/admin-projects";
import { cn, slugify } from "@/lib/utils";

type FieldErrors = Record<string, string>;

export function ProjectEditor({ initial }: { initial?: AdminProject }) {
  const router = useRouter();

  const [id, setId] = useState<string | null>(initial?.id ?? null);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugLocked, setSlugLocked] = useState(Boolean(initial));
  const [slugEditing, setSlugEditing] = useState(false);
  const [tagline, setTagline] = useState(initial?.tagline ?? "");
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [bodyOverview, setBodyOverview] = useState(initial?.body_overview ?? "");
  const [bodyWhyBuilt, setBodyWhyBuilt] = useState(initial?.body_why_built ?? "");
  const [bodyLearning, setBodyLearning] = useState(initial?.body_learning ?? "");
  const [coverUrl, setCoverUrl] = useState(initial?.cover_url ?? "");
  const [repoUrl, setRepoUrl] = useState(initial?.repo_url ?? "");
  const [liveUrl, setLiveUrl] = useState(initial?.live_url ?? "");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);

  const [status, setStatus] = useState(initial?.status ?? "draft");
  const [publishedAt, setPublishedAt] = useState<string | null>(initial?.published_at ?? null);

  const [saving, setSaving] = useState<null | "draft" | "publish">(null);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  // Serialised form at load / last save; "Unsaved changes" means it differs.
  const [snapshot, setSnapshot] = useState(() => JSON.stringify(buildInput()));
  const [pickingCover, setPickingCover] = useState(false);

  const dirty = JSON.stringify(buildInput()) !== snapshot;

  function touch() {
    setSavedNote(null);
  }

  function buildInput(): ProjectInput {
    return {
      title: title.trim(),
      slug: slug.trim(),
      tagline: tagline.trim(),
      summary: summary.trim(),
      body_overview: bodyOverview,
      body_why_built: bodyWhyBuilt,
      body_learning: bodyLearning,
      cover_url: coverUrl.trim(),
      repo_url: repoUrl.trim(),
      live_url: liveUrl.trim(),
      featured,
      tags,
    };
  }

  function applySaved(saved: AdminProject) {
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

  async function persist(kind: "draft" | "publish"): Promise<AdminProject | null> {
    setSaving(kind);
    setError(null);
    setFieldErrors({});
    try {
      const input = buildInput();
      const saved = id ? await updateProject(id, input) : await createProject(input);
      applySaved(saved);
      setSnapshot(JSON.stringify({ ...input, slug: saved.slug, tags: saved.tags }));
      if (!id) {
        window.history.replaceState(null, "", `/admin/projects/${saved.id}`);
      }
      return saved;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setSaving(null);
    }
  }

  async function onSaveDraft() {
    await persist("draft");
  }

  async function onPublish() {
    const saved = await persist("publish");
    if (!saved) return;
    setSaving("publish");
    try {
      const published = await publishProject(saved.id);
      applySaved(published);
      setSavedNote("Published");
    } catch (err) {
      handleError(err);
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-1px)] flex-col bg-paper">
      <EditorBar
        section="Projects"
        sectionHref="/admin/projects"
        isNew={!id}
        saving={saving}
        dirty={dirty}
        savedNote={savedNote}
        status={status}
        viewHref={`/projects/${slug}`}
        onSaveDraft={onSaveDraft}
        onPublish={onPublish}
      />

      {error && (
        <div className="px-5 pt-4 md:px-8">
          <ErrorNote>{error}</ErrorNote>
        </div>
      )}

      <TitleSlugRow
        kind="project"
        title={title}
        slug={slug}
        slugEditing={slugEditing}
        status={status}
        publishedAt={publishedAt}
        titleError={fieldErrors.title}
        slugError={fieldErrors.slug}
        onTitle={(v) => {
          setTitle(v);
          if (!slugLocked) setSlug(slugify(v));
          touch();
        }}
        onSlug={(v) => {
          setSlug(v);
          setSlugLocked(true);
          touch();
        }}
        onSlugEditing={setSlugEditing}
      />

      {/* Two columns: metadata | three markdown body sections */}
      <div className="grid flex-1 grid-cols-1 gap-4 p-4 md:p-6 lg:grid-cols-[340px_1fr]">
        {/* Metadata panel */}
        <aside
          aria-label="Project metadata"
          className="space-y-5 self-start rounded-card border border-ink/15 bg-sheet p-5 shadow-paper"
        >
          <Field label="Tagline" htmlFor="proj-tagline" error={fieldErrors.tagline}>
            <input
              id="proj-tagline"
              value={tagline}
              onChange={(e) => {
                setTagline(e.target.value);
                touch();
              }}
              placeholder="One-line hook"
              aria-invalid={fieldErrors.tagline ? true : undefined}
              aria-describedby={fieldErrors.tagline ? "proj-tagline-error" : undefined}
              className={fieldCls(fieldErrors.tagline, { mono: false })}
            />
          </Field>
          <Field label="Summary" htmlFor="proj-summary" error={fieldErrors.summary}>
            <textarea
              id="proj-summary"
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                touch();
              }}
              rows={3}
              placeholder="Card subtitle + meta description."
              aria-invalid={fieldErrors.summary ? true : undefined}
              aria-describedby={fieldErrors.summary ? "proj-summary-error" : undefined}
              className={cn(fieldCls(fieldErrors.summary), "resize-none leading-snug")}
            />
          </Field>

          <Field label="Tags" htmlFor="proj-tags">
            <TagInput
              id="proj-tags"
              tags={tags}
              onChange={(t) => {
                setTags(t);
                touch();
              }}
            />
          </Field>

          <Field label="Cover image URL" htmlFor="proj-cover" error={fieldErrors.cover_url}>
            <div className="flex gap-2">
              <input
                id="proj-cover"
                value={coverUrl}
                onChange={(e) => {
                  setCoverUrl(e.target.value);
                  touch();
                }}
                placeholder="https://…"
                aria-invalid={fieldErrors.cover_url ? true : undefined}
                aria-describedby={fieldErrors.cover_url ? "proj-cover-error" : undefined}
                className={fieldCls(fieldErrors.cover_url, { mono: true })}
              />
              <PillButton
                still
                size="sm"
                variant="secondary"
                className="shrink-0 self-start border border-ink/30"
                onClick={() => setPickingCover(true)}
              >
                Pick
              </PillButton>
            </div>
          </Field>

          <Field label="Repo URL" htmlFor="proj-repo" error={fieldErrors.repo_url}>
            <input
              id="proj-repo"
              value={repoUrl}
              onChange={(e) => {
                setRepoUrl(e.target.value);
                touch();
              }}
              placeholder="https://github.com/…"
              aria-invalid={fieldErrors.repo_url ? true : undefined}
              aria-describedby={fieldErrors.repo_url ? "proj-repo-error" : undefined}
              className={fieldCls(fieldErrors.repo_url, { mono: true })}
            />
          </Field>

          <Field label="Live URL" htmlFor="proj-live" error={fieldErrors.live_url}>
            <input
              id="proj-live"
              value={liveUrl}
              onChange={(e) => {
                setLiveUrl(e.target.value);
                touch();
              }}
              placeholder="https://…"
              aria-invalid={fieldErrors.live_url ? true : undefined}
              aria-describedby={fieldErrors.live_url ? "proj-live-error" : undefined}
              className={fieldCls(fieldErrors.live_url, { mono: true })}
            />
          </Field>

          <label className="flex items-center gap-3 rounded-md border border-ink/20 bg-sheet px-3 py-2.5 text-sm font-semibold">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => {
                setFeatured(e.target.checked);
                touch();
              }}
              className="h-4 w-4"
            />
            Featured on homepage
          </label>
        </aside>

        {/* Body sections */}
        <section aria-label="Case study" className="min-w-0 space-y-4">
          <BodySection
            id="proj-overview"
            label="Overview"
            value={bodyOverview}
            error={fieldErrors.body_overview}
            onChange={(v) => {
              setBodyOverview(v);
              touch();
            }}
          />
          <BodySection
            id="proj-why"
            label="Why I built this"
            value={bodyWhyBuilt}
            error={fieldErrors.body_why_built}
            onChange={(v) => {
              setBodyWhyBuilt(v);
              touch();
            }}
          />
          <BodySection
            id="proj-learning"
            label="Learning journey"
            value={bodyLearning}
            error={fieldErrors.body_learning}
            onChange={(v) => {
              setBodyLearning(v);
              touch();
            }}
          />
        </section>
      </div>

      <ImagePicker
        open={pickingCover}
        onClose={() => setPickingCover(false)}
        onSelect={(url) => {
          setCoverUrl(url);
          touch();
          setPickingCover(false);
        }}
      />
    </div>
  );
}

function BodySection({
  id,
  label,
  value,
  error,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  // SCRUM-83: insert ![alt](url) at the cursor (or append) when an image is
  // picked, same affordance as the post editor.
  function insertAtCursor(text: string) {
    const el = textareaRef.current;
    if (!el) {
      onChange(value ? `${value}\n${text}` : text);
      return;
    }
    const { selectionStart: s, selectionEnd: e, value: v } = el;
    const next = v.slice(0, s) + text + v.slice(e);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = s + text.length;
    });
  }

  return (
    <div className="rounded-card border border-ink/15 bg-sheet p-5 shadow-paper">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label} <span className="font-normal text-pencil">(markdown)</span>
        </label>
        <PillButton
          still
          size="sm"
          variant="secondary"
          className="border border-ink/30"
          onClick={() => setPickerOpen(true)}
        >
          <ImageIcon className="mr-1.5 h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
          Insert image
        </PillButton>
      </div>
      <textarea
        id={id}
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={10}
        placeholder={`## ${label}\n\nWrite in markdown…`}
        spellCheck
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(fieldCls(error, { mono: true }), "resize-y leading-relaxed focus-visible:bg-highlight-yellow/10")}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 font-mono text-xs text-pen-red">
          {error}
        </p>
      )}

      <ImagePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url, alt) => {
          insertAtCursor(`![${alt}](${url})`);
          setPickerOpen(false);
        }}
        withAltPrompt
      />
    </div>
  );
}
