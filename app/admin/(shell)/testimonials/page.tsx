"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Plus } from "lucide-react";

import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { Field, fieldCls } from "@/components/admin/field";
import {
  AdminPage,
  EmptyState,
  ErrorNote,
  Ledger,
  LedgerCell,
  LedgerRow,
  LoadingLine,
} from "@/components/admin/workbench";
import { PillButton } from "@/components/site/parts/pill-button";
import {
  ApiError,
  UNAUTHORIZED,
  type AdminTestimonial,
  type TestimonialInput,
  createTestimonial,
  deleteTestimonial,
  fetchAdminTestimonials,
  setTestimonialVisibility,
  updateTestimonial,
} from "@/lib/admin-testimonials";
import { cn } from "@/lib/utils";

type FieldErrors = Record<string, string>;
type EditState = null | "new" | AdminTestimonial;

export default function AdminTestimonialsPage() {
  const router = useRouter();
  const [items, setItems] = useState<AdminTestimonial[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<EditState>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  function onUnauthorized(err: unknown): boolean {
    if (err instanceof ApiError && err.message === UNAUTHORIZED) {
      router.replace("/admin/login");
      return true;
    }
    return false;
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchAdminTestimonials();
        if (!cancelled) setItems(data);
      } catch (err) {
        if (onUnauthorized(err)) return;
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load");
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  async function onToggle(item: AdminTestimonial) {
    setTogglingId(item.id);
    try {
      const saved = await setTestimonialVisibility(item.id, !item.visible);
      setItems((prev) => prev?.map((x) => (x.id === saved.id ? saved : x)) ?? null);
    } catch (err) {
      if (onUnauthorized(err)) return;
      setError(err instanceof Error ? err.message : "Could not change visibility");
    } finally {
      setTogglingId(null);
    }
  }

  async function onDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteTestimonial(id);
      setItems((prev) => prev?.filter((x) => x.id !== id) ?? null);
    } catch (err) {
      if (onUnauthorized(err)) return;
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  }

  function onSaved(saved: AdminTestimonial) {
    setItems((prev) => {
      if (!prev) return [saved];
      const exists = prev.some((x) => x.id === saved.id);
      return exists ? prev.map((x) => (x.id === saved.id ? saved : x)) : [...prev, saved];
    });
    setEditing(null);
  }

  return (
    <AdminPage
      eyebrow="Content"
      title="Testimonials"
      actions={
        <PillButton still size="sm" onClick={() => setEditing("new")}>
          <Plus className="mr-1.5 h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          New
        </PillButton>
      }
    >
      <p className="-mt-4 mb-6 text-sm text-pencil">Hidden testimonials stay off the public site.</p>

      {error && <ErrorNote>{error}</ErrorNote>}

      {editing !== null && (
        <TestimonialForm
          key={editing === "new" ? "new" : editing.id}
          initial={editing === "new" ? undefined : editing}
          onCancel={() => setEditing(null)}
          onSaved={onSaved}
          onUnauthorized={() => router.replace("/admin/login")}
        />
      )}

      {items === null && !error ? (
        <LoadingLine />
      ) : items && items.length === 0 ? (
        <EmptyState title="Nothing here yet">Add your first quote to get started.</EmptyState>
      ) : (
        <Ledger
          caption="Testimonials"
          columns={[
            { label: "Quote" },
            { label: "Author" },
            { label: "Actions", align: "right", srOnly: true },
          ]}
        >
          {items?.map((item) => (
            <LedgerRow key={item.id} className="align-top">
              <LedgerCell className="max-w-md">
                <p className="text-sm leading-snug">“{item.quote}”</p>
              </LedgerCell>
              <LedgerCell>
                <p className="font-display text-sm font-semibold">{item.author_name}</p>
                <p className="text-xs text-pencil">
                  {[item.author_role, item.author_company].filter(Boolean).join(", ")}
                </p>
              </LedgerCell>
              <LedgerCell align="right" className="whitespace-nowrap max-lg:whitespace-normal">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <PillButton
                    still
                    size="sm"
                    variant={item.visible ? "highlight" : "secondary"}
                    className={cn(!item.visible && "border border-ink/30")}
                    aria-label={`${item.visible ? "Visible" : "Hidden"}, testimonial from ${item.author_name}. Activate to ${item.visible ? "hide" : "show"}`}
                    onClick={() => onToggle(item)}
                    disabled={togglingId === item.id}
                  >
                    {item.visible ? (
                      <Eye className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <EyeOff className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {item.visible ? "Visible" : "Hidden"}
                  </PillButton>
                  <PillButton
                    still
                    size="sm"
                    variant="secondary"
                    className="border border-ink/30"
                    aria-label={`Edit testimonial from ${item.author_name}`}
                    onClick={() => setEditing(item)}
                  >
                    Edit
                  </PillButton>
                  <ConfirmDelete
                    label={`testimonial from ${item.author_name}`}
                    busy={deletingId === item.id}
                    onConfirm={() => onDelete(item.id)}
                  />
                </div>
              </LedgerCell>
            </LedgerRow>
          ))}
        </Ledger>
      )}
    </AdminPage>
  );
}

function TestimonialForm({
  initial,
  onCancel,
  onSaved,
  onUnauthorized,
}: {
  initial?: AdminTestimonial;
  onCancel: () => void;
  onSaved: (t: AdminTestimonial) => void;
  onUnauthorized: () => void;
}) {
  const [authorName, setAuthorName] = useState(initial?.author_name ?? "");
  const [authorRole, setAuthorRole] = useState(initial?.author_role ?? "");
  const [authorCompany, setAuthorCompany] = useState(initial?.author_company ?? "");
  const [quote, setQuote] = useState(initial?.quote ?? "");
  const [visible, setVisible] = useState(initial?.visible ?? true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFieldErrors({});
    const input: TestimonialInput = {
      author_name: authorName.trim(),
      author_role: authorRole.trim(),
      author_company: authorCompany.trim(),
      quote: quote.trim(),
      visible,
    };
    try {
      const saved = initial
        ? await updateTestimonial(initial.id, input)
        : await createTestimonial(input);
      onSaved(saved);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.message === UNAUTHORIZED) {
          onUnauthorized();
          return;
        }
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
        setError(err.message);
      } else {
        setError(err instanceof Error ? err.message : "Save failed");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mb-8 rounded-card border border-ink/15 bg-sheet p-5 shadow-paper md:p-6"
    >
      <h2 className="mb-4 font-display text-lg font-bold">
        {initial ? "Edit testimonial" : "New testimonial"}
      </h2>

      {error && <ErrorNote>{error}</ErrorNote>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Author" htmlFor="t-author" error={fieldErrors.author_name}>
          <input
            id="t-author"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            aria-invalid={fieldErrors.author_name ? true : undefined}
            aria-describedby={fieldErrors.author_name ? "t-author-error" : undefined}
            className={fieldCls(fieldErrors.author_name)}
          />
        </Field>
        <Field label="Role" htmlFor="t-role" error={fieldErrors.author_role}>
          <input
            id="t-role"
            value={authorRole}
            onChange={(e) => setAuthorRole(e.target.value)}
            aria-invalid={fieldErrors.author_role ? true : undefined}
            aria-describedby={fieldErrors.author_role ? "t-role-error" : undefined}
            className={fieldCls(fieldErrors.author_role)}
          />
        </Field>
        <Field label="Company" htmlFor="t-company" error={fieldErrors.author_company}>
          <input
            id="t-company"
            value={authorCompany}
            onChange={(e) => setAuthorCompany(e.target.value)}
            aria-invalid={fieldErrors.author_company ? true : undefined}
            aria-describedby={fieldErrors.author_company ? "t-company-error" : undefined}
            className={fieldCls(fieldErrors.author_company)}
          />
        </Field>
      </div>

      <div className="mt-4">
        <Field label="Quote" htmlFor="t-quote" error={fieldErrors.quote}>
          <textarea
            id="t-quote"
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            rows={3}
            aria-invalid={fieldErrors.quote ? true : undefined}
            aria-describedby={fieldErrors.quote ? "t-quote-error" : undefined}
            className={cn(fieldCls(fieldErrors.quote), "resize-y leading-relaxed")}
          />
        </Field>
      </div>

      <label className="mt-4 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={visible}
          onChange={(e) => setVisible(e.target.checked)}
          className="h-4 w-4"
        />
        Visible on the public site
      </label>

      <div className="mt-5 flex items-center gap-3">
        <PillButton type="submit" still size="sm" disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </PillButton>
        <PillButton
          still
          size="sm"
          variant="secondary"
          className="border border-ink/30"
          onClick={onCancel}
        >
          Cancel
        </PillButton>
      </div>
    </form>
  );
}
