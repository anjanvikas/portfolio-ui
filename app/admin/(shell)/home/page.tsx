"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Field, fieldCls } from "@/components/admin/field";
import { HOME_DEFAULTS } from "@/components/site/home/content";
import { resolveHomeContent } from "@/components/site/home/resolve";
import {
  ApiError,
  UNAUTHORIZED,
  fetchAdminHome,
  updateHome,
} from "@/lib/admin-home";
import type { HomeContent, StickerColor, StickerShape } from "@/lib/api";
import { cn } from "@/lib/utils";

type FieldErrors = Record<string, string>;
type Sticker = HomeContent["stickers"][number];

const COLORS: StickerColor[] = ["yellow", "sky", "pink", "mint", "sheet"];
const SHAPES: StickerShape[] = ["rounded", "pill"];
const MAX_STICKERS = 16;

const areaCls = (error?: string) =>
  cn(fieldCls(error), "resize-y leading-relaxed");
const smallBtn =
  "border-2 border-ink bg-paper px-2 py-1 font-display text-xs font-bold uppercase hover:bg-accent disabled:opacity-40";

export default function AdminHomePage() {
  const router = useRouter();
  const [form, setForm] = useState<HomeContent | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const api = await fetchAdminHome();
        if (!cancelled) setForm(resolveHomeContent(api));
      } catch (err) {
        if (err instanceof ApiError && err.message === UNAUTHORIZED) {
          router.replace("/admin/login");
          return;
        }
        if (!cancelled) setLoadError(err instanceof Error ? err.message : "Failed to load home content");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  function update(fn: (f: HomeContent) => HomeContent) {
    setForm((f) => (f ? fn(f) : f));
    setSavedNote(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError(null);
    setFieldErrors({});
    try {
      const saved = await updateHome(form);
      setForm(resolveHomeContent(saved));
      setSavedNote(`Saved ${new Date().toLocaleTimeString()}`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.message === UNAUTHORIZED) {
          router.replace("/admin/login");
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

  if (loadError) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16 text-center">
        <p className="font-display text-xl font-bold">{loadError}</p>
      </div>
    );
  }
  if (!form) {
    return <p className="px-5 py-10 font-mono text-sm text-muted-brut md:px-8">Loading…</p>;
  }

  const fe = fieldErrors;
  const moveSticker = (i: number, dir: -1 | 1) =>
    update((f) => {
      const j = i + dir;
      if (j < 0 || j >= f.stickers.length) return f;
      const next = [...f.stickers];
      [next[i], next[j]] = [next[j], next[i]];
      return { ...f, stickers: next };
    });
  const setSticker = (i: number, patch: Partial<Sticker>) =>
    update((f) => ({
      ...f,
      stickers: f.stickers.map((s, k) => (k === i ? { ...s, ...patch } : s)),
    }));

  return (
    <div className="mx-auto max-w-3xl px-5 py-8 md:px-8 md:py-10">
      <header className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted-brut">Settings</p>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight md:text-4xl">Home page</h1>
        </div>
        <span aria-live="polite" className="font-mono text-xs text-muted-brut">
          {saving ? "Saving…" : savedNote}
        </span>
      </header>

      {error && (
        <p role="alert" className="mb-6 border-2 border-accent-2 bg-accent-2/10 px-4 py-3 font-mono text-sm">
          {error}
        </p>
      )}

      <form onSubmit={onSubmit} className="space-y-10">
        <Section
          title="Badge"
          onReset={() =>
            update((f) => ({
              ...f,
              open_to_roles: HOME_DEFAULTS.open_to_roles,
              open_to_roles_label: HOME_DEFAULTS.open_to_roles_label,
            }))
          }
        >
          <label className="flex items-center gap-2 font-mono text-sm">
            <input
              type="checkbox"
              checked={form.open_to_roles}
              onChange={(e) => update((f) => ({ ...f, open_to_roles: e.target.checked }))}
              className="size-4"
            />
            Show the &ldquo;open to roles&rdquo; badge
          </label>
          <Field label="Badge label" error={fe.open_to_roles_label}>
            <input
              value={form.open_to_roles_label}
              onChange={(e) => update((f) => ({ ...f, open_to_roles_label: e.target.value }))}
              className={fieldCls(fe.open_to_roles_label)}
            />
          </Field>
        </Section>

        <Section
          title="Hero asides"
          onReset={() => update((f) => ({ ...f, hero: HOME_DEFAULTS.hero }))}
        >
          {(["greeting", "caption", "note", "hint"] as const).map((k) => (
            <Field key={k} label={k} error={fe[`hero.${k}`]}>
              <input
                value={form.hero[k]}
                onChange={(e) => update((f) => ({ ...f, hero: { ...f.hero, [k]: e.target.value } }))}
                className={fieldCls(fe[`hero.${k}`])}
              />
            </Field>
          ))}
        </Section>

        <Section
          title="Beliefs"
          onReset={() => update((f) => ({ ...f, beliefs: HOME_DEFAULTS.beliefs }))}
        >
          {fe.beliefs && <p className="font-mono text-xs text-accent-2">{fe.beliefs}</p>}
          {form.beliefs.map((b, i) => (
            <div key={i} className="space-y-3 border-2 border-ink p-4">
              <Field label={`Belief ${i + 1} title`} error={fe[`beliefs[${i}].title`]}>
                <input
                  value={b.title}
                  onChange={(e) =>
                    update((f) => ({
                      ...f,
                      beliefs: f.beliefs.map((x, k) => (k === i ? { ...x, title: e.target.value } : x)),
                    }))
                  }
                  className={fieldCls(fe[`beliefs[${i}].title`])}
                />
              </Field>
              <Field label={`Belief ${i + 1} body`} error={fe[`beliefs[${i}].body`]}>
                <textarea
                  rows={3}
                  value={b.body}
                  onChange={(e) =>
                    update((f) => ({
                      ...f,
                      beliefs: f.beliefs.map((x, k) => (k === i ? { ...x, body: e.target.value } : x)),
                    }))
                  }
                  className={areaCls(fe[`beliefs[${i}].body`])}
                />
              </Field>
            </div>
          ))}
        </Section>

        <Section
          title="Looking for"
          onReset={() => update((f) => ({ ...f, looking_for: HOME_DEFAULTS.looking_for }))}
        >
          {(
            [
              ["intro", "Intro"],
              ["cta_label", "CTA label"],
              ["done_note", "Done note"],
            ] as const
          ).map(([k, label]) => (
            <Field key={k} label={label} error={fe[`looking_for.${k}`]}>
              <input
                value={form.looking_for[k]}
                onChange={(e) =>
                  update((f) => ({ ...f, looking_for: { ...f.looking_for, [k]: e.target.value } }))
                }
                className={fieldCls(fe[`looking_for.${k}`])}
              />
            </Field>
          ))}
          {fe["looking_for.items"] && (
            <p className="font-mono text-xs text-accent-2">{fe["looking_for.items"]}</p>
          )}
          {form.looking_for.items.map((it, i) => (
            <div key={i} className="grid gap-3 border-2 border-ink p-4 sm:grid-cols-2">
              {(["label", "sub"] as const).map((k) => (
                <Field
                  key={k}
                  label={`Item ${i + 1} ${k}`}
                  error={fe[`looking_for.items[${i}].${k}`]}
                >
                  <input
                    value={it[k]}
                    onChange={(e) =>
                      update((f) => ({
                        ...f,
                        looking_for: {
                          ...f.looking_for,
                          items: f.looking_for.items.map((x, j) =>
                            j === i ? { ...x, [k]: e.target.value } : x,
                          ),
                        },
                      }))
                    }
                    className={fieldCls(fe[`looking_for.items[${i}].${k}`])}
                  />
                </Field>
              ))}
            </div>
          ))}
        </Section>

        <Section
          title="Stickers"
          onReset={() => update((f) => ({ ...f, stickers: HOME_DEFAULTS.stickers }))}
        >
          {fe.stickers && <p className="font-mono text-xs text-accent-2">{fe.stickers}</p>}
          <ul className="space-y-3">
            {form.stickers.map((s, i) => (
              <li key={i} className="flex flex-wrap items-start gap-2 border-2 border-ink p-3">
                <div className="min-w-40 flex-1">
                  <input
                    aria-label={`Sticker ${i + 1} name`}
                    value={s.name}
                    onChange={(e) => setSticker(i, { name: e.target.value })}
                    className={fieldCls(fe[`stickers[${i}].name`])}
                  />
                  {fe[`stickers[${i}].name`] && (
                    <p className="mt-1 font-mono text-xs text-accent-2">{fe[`stickers[${i}].name`]}</p>
                  )}
                </div>
                <select
                  aria-label={`Sticker ${i + 1} colour`}
                  value={s.color}
                  onChange={(e) => setSticker(i, { color: e.target.value as StickerColor })}
                  className={cn(fieldCls(fe[`stickers[${i}].color`]), "w-auto")}
                >
                  {COLORS.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <select
                  aria-label={`Sticker ${i + 1} shape`}
                  value={s.shape}
                  onChange={(e) => setSticker(i, { shape: e.target.value as StickerShape })}
                  className={cn(fieldCls(fe[`stickers[${i}].shape`]), "w-auto")}
                >
                  {SHAPES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <div className="flex gap-1 py-1">
                  <button type="button" className={smallBtn} disabled={i === 0} onClick={() => moveSticker(i, -1)} aria-label={`Move sticker ${i + 1} up`}>
                    Up
                  </button>
                  <button type="button" className={smallBtn} disabled={i === form.stickers.length - 1} onClick={() => moveSticker(i, 1)} aria-label={`Move sticker ${i + 1} down`}>
                    Down
                  </button>
                  <button
                    type="button"
                    className={smallBtn}
                    aria-label={`Remove sticker ${i + 1}`}
                    onClick={() => update((f) => ({ ...f, stickers: f.stickers.filter((_, k) => k !== i) }))}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={smallBtn}
            disabled={form.stickers.length >= MAX_STICKERS}
            onClick={() =>
              update((f) => ({
                ...f,
                stickers: [...f.stickers, { name: "", color: "yellow", shape: "rounded" }],
              }))
            }
          >
            Add sticker
          </button>
        </Section>

        <button
          type="submit"
          disabled={saving}
          className="border-2 border-ink bg-accent px-5 py-2.5 font-display text-sm font-bold uppercase tracking-wide shadow-brut transition-transform hover:-translate-y-0.5 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save home page"}
        </button>
      </form>
    </div>
  );
}

function EmptyHint() {
  return (
    <p className="font-mono text-xs text-muted-brut">
      Leaving a list empty (or a field blank) shows the default copy on the site.
    </p>
  );
}

function Section({
  title,
  onReset,
  children,
}: {
  title: string;
  onReset: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3 border-b-2 border-ink pb-2">
        <h2 className="font-display text-xl font-bold uppercase">{title}</h2>
        <button type="button" onClick={onReset} className={smallBtn}>
          Reset to default copy
        </button>
      </div>
      {children}
      <EmptyHint />
    </section>
  );
}
