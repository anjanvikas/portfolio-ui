"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, Plus } from "lucide-react";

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
  type AdminExperience,
  type ExperienceInput,
  createExperience,
  deleteExperience,
  fetchAdminExperience,
  reorderExperience,
  updateExperience,
} from "@/lib/admin-experience";
import { cn } from "@/lib/utils";

type FieldErrors = Record<string, string>;
// `editing` is null (closed), "new", or an entry being edited.
type EditState = null | "new" | AdminExperience;

export default function AdminExperiencePage() {
  const router = useRouter();
  const [items, setItems] = useState<AdminExperience[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<EditState>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [orderNote, setOrderNote] = useState<string | null>(null);
  // Latest persist request wins; older responses are ignored so rapid
  // Move presses never snap the list back.
  const orderSeq = useRef(0);
  // Move buttons by "<id>:<up|down>", and the one to re-focus after a move.
  const moveBtns = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<{ id: string; dir: "up" | "down" } | null>(null);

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
        const data = await fetchAdminExperience();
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

  async function onDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteExperience(id);
      setItems((prev) => prev?.filter((x) => x.id !== id) ?? null);
    } catch (err) {
      if (onUnauthorized(err)) return;
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  }

  // ---- keyboard reorder (Move up / Move down) ----------------------------
  function onMove(index: number, delta: -1 | 1) {
    if (!items) return;
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setItems(next); // optimistic
    pendingFocus.current = { id: moved.id, dir: delta === -1 ? "up" : "down" };
    persistOrder(next.map((x) => x.id));
  }

  // Reordering re-parents the row's DOM node, which drops focus. Put it back
  // on the same-direction button, or the other one when that is now disabled.
  useEffect(() => {
    const want = pendingFocus.current;
    if (!want || !items) return;
    pendingFocus.current = null;
    const idx = items.findIndex((x) => x.id === want.id);
    const atEnd = want.dir === "up" ? idx === 0 : idx === items.length - 1;
    const dir = atEnd ? (want.dir === "up" ? "down" : "up") : want.dir;
    moveBtns.current.get(`${want.id}:${dir}`)?.focus();
  }, [items]);

  // ---- drag-to-reorder ---------------------------------------------------
  function onDrop(targetIndex: number) {
    if (dragIndex === null || dragIndex === targetIndex || !items) {
      setDragIndex(null);
      return;
    }
    const next = [...items];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIndex, 0, moved);
    setItems(next); // optimistic
    setDragIndex(null);
    persistOrder(next.map((x) => x.id));
  }

  async function persistOrder(ids: string[]) {
    const seq = ++orderSeq.current;
    setOrderNote("Saving order…");
    setError(null);
    try {
      const saved = await reorderExperience(ids);
      if (seq !== orderSeq.current) return;
      setItems(saved);
      setOrderNote("Order saved");
    } catch (err) {
      if (seq !== orderSeq.current) return;
      if (onUnauthorized(err)) return;
      setOrderNote(null);
      setError(err instanceof Error ? err.message : "Could not save order");
      // Reload to recover the true order.
      try {
        setItems(await fetchAdminExperience());
      } catch {
        /* leave optimistic state */
      }
    }
  }

  function onSaved(saved: AdminExperience) {
    setItems((prev) => {
      if (!prev) return [saved];
      const exists = prev.some((x) => x.id === saved.id);
      // A new entry lands at the top (highest sort_order); an edit replaces in place.
      return exists ? prev.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...prev];
    });
    setEditing(null);
  }

  return (
    <AdminPage
      eyebrow="Content"
      title="Experience"
      actions={
        <PillButton still size="sm" onClick={() => setEditing("new")}>
          <Plus className="mr-1.5 h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          New
        </PillButton>
      }
    >
      <p className="-mt-4 mb-6 text-sm text-pencil">
        Drag the handle or use Move up / Move down to reorder. The order saves automatically.
        <span role="status" className="ml-2 font-mono text-xs">
          {orderNote}
        </span>
      </p>

      {error && <ErrorNote>{error}</ErrorNote>}

      {editing !== null && (
        <ExperienceForm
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
        <EmptyState title="Nothing here yet">Add your first role to get started.</EmptyState>
      ) : (
        <Ledger
          caption="Experience"
          columns={[
            { label: "Role" },
            { label: "Dates" },
            { label: "Actions", align: "right", srOnly: true },
          ]}
        >
          {items?.map((item, i) => (
            <LedgerRow
              key={item.id}
              draggable
              onDragStart={() => setDragIndex(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(i)}
              onDragEnd={() => setDragIndex(null)}
              className={cn(dragIndex === i && "opacity-50")}
            >
              <LedgerCell className="min-w-44">
                <div className="flex items-start gap-2">
                  <GripVertical
                    className="mt-0.5 h-5 w-5 shrink-0 cursor-grab text-pencil active:cursor-grabbing"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-display font-semibold">{item.role}</p>
                    <p className="text-sm text-pencil">
                      {item.company}
                      {item.location ? ` · ${item.location}` : ""}
                    </p>
                  </div>
                </div>
              </LedgerCell>
              <LedgerCell mono className="whitespace-nowrap">
                {item.start_date} → {item.end_date ?? "Present"}
              </LedgerCell>
              <LedgerCell align="right" className="whitespace-nowrap max-lg:whitespace-normal">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <PillButton
                    still
                    size="sm"
                    variant="secondary"
                    className="border-0 bg-transparent px-2 text-pencil hover:bg-paper"
                    aria-label={`Move up ${item.role} at ${item.company}`}
                    ref={(el) => {
                      const k = `${item.id}:up`;
                      if (el) moveBtns.current.set(k, el);
                      else moveBtns.current.delete(k);
                    }}
                    disabled={i === 0}
                    onClick={() => onMove(i, -1)}
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">Move up</span>
                  </PillButton>
                  <PillButton
                    still
                    size="sm"
                    variant="secondary"
                    className="border-0 bg-transparent px-2 text-pencil hover:bg-paper"
                    aria-label={`Move down ${item.role} at ${item.company}`}
                    ref={(el) => {
                      const k = `${item.id}:down`;
                      if (el) moveBtns.current.set(k, el);
                      else moveBtns.current.delete(k);
                    }}
                    disabled={i === items.length - 1}
                    onClick={() => onMove(i, 1)}
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">Move down</span>
                  </PillButton>
                  <PillButton
                    still
                    size="sm"
                    variant="secondary"
                    className="border border-line"
                    aria-label={`Edit ${item.role} at ${item.company}`}
                    onClick={() => setEditing(item)}
                  >
                    Edit
                  </PillButton>
                  <ConfirmDelete
                    label={`${item.role} at ${item.company}`}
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

function ExperienceForm({
  initial,
  onCancel,
  onSaved,
  onUnauthorized,
}: {
  initial?: AdminExperience;
  onCancel: () => void;
  onSaved: (e: AdminExperience) => void;
  onUnauthorized: () => void;
}) {
  const [company, setCompany] = useState(initial?.company ?? "");
  const [role, setRole] = useState(initial?.role ?? "");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [startDate, setStartDate] = useState(initial?.start_date ?? "");
  const [current, setCurrent] = useState(initial ? initial.end_date === null : true);
  const [endDate, setEndDate] = useState(initial?.end_date ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFieldErrors({});
    const input: ExperienceInput = {
      company: company.trim(),
      role: role.trim(),
      location: location.trim(),
      start_date: startDate,
      end_date: current ? null : endDate || null,
      description,
    };
    try {
      const saved = initial ? await updateExperience(initial.id, input) : await createExperience(input);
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
        {initial ? "Edit experience" : "New experience"}
      </h2>

      {error && <ErrorNote>{error}</ErrorNote>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Company" htmlFor="exp-company" error={fieldErrors.company}>
          <input
            id="exp-company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            aria-invalid={fieldErrors.company ? true : undefined}
            aria-describedby={fieldErrors.company ? "exp-company-error" : undefined}
            className={fieldCls(fieldErrors.company)}
          />
        </Field>
        <Field label="Role" htmlFor="exp-role" error={fieldErrors.role}>
          <input
            id="exp-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            aria-invalid={fieldErrors.role ? true : undefined}
            aria-describedby={fieldErrors.role ? "exp-role-error" : undefined}
            className={fieldCls(fieldErrors.role)}
          />
        </Field>
        <Field label="Location" htmlFor="exp-location" error={fieldErrors.location}>
          <input
            id="exp-location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Remote, Bengaluru, …"
            aria-invalid={fieldErrors.location ? true : undefined}
            aria-describedby={fieldErrors.location ? "exp-location-error" : undefined}
            className={fieldCls(fieldErrors.location)}
          />
        </Field>
        <Field label="Start date" htmlFor="exp-start" error={fieldErrors.start_date}>
          <input
            id="exp-start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            aria-invalid={fieldErrors.start_date ? true : undefined}
            aria-describedby={fieldErrors.start_date ? "exp-start-error" : undefined}
            className={fieldCls(fieldErrors.start_date, { mono: true })}
          />
        </Field>
        <div>
          <label className="mb-1.5 flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={current}
              onChange={(e) => setCurrent(e.target.checked)}
              className="h-4 w-4"
            />
            Current role (no end date)
          </label>
          {!current && (
            <Field label="End date" htmlFor="exp-end" error={fieldErrors.end_date}>
              <input
                id="exp-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                aria-invalid={fieldErrors.end_date ? true : undefined}
                aria-describedby={fieldErrors.end_date ? "exp-end-error" : undefined}
                className={fieldCls(fieldErrors.end_date, { mono: true })}
              />
            </Field>
          )}
        </div>
      </div>

      <div className="mt-4">
        <Field
          label="Description (markdown)"
          htmlFor="exp-description"
          error={fieldErrors.description}
        >
          <textarea
            id="exp-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            aria-invalid={fieldErrors.description ? true : undefined}
            aria-describedby={fieldErrors.description ? "exp-description-error" : undefined}
            className={cn(fieldCls(fieldErrors.description, { mono: true }), "resize-y leading-relaxed")}
          />
        </Field>
      </div>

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
