"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Field, fieldCls } from "@/components/admin/field";
import { ImagePicker } from "@/components/admin/image-picker";
import { AdminPage, FORM_WIDTH, ErrorNote, LoadingLine } from "@/components/admin/workbench";
import { PillButton } from "@/components/site/parts/pill-button";
import {
  ApiError,
  UNAUTHORIZED,
  type ProfileInput,
  fetchAdminProfile,
  updateProfile,
} from "@/lib/admin-profile";

type FieldErrors = Record<string, string>;

export default function AdminProfilePage() {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");

  const [saving, setSaving] = useState(false);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [pickingAvatar, setPickingAvatar] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const p = await fetchAdminProfile();
        if (cancelled) return;
        setName(p.name);
        setHeadline(p.headline);
        setBio(p.bio);
        setLocation(p.location);
        setEmail(p.email);
        setAvatarUrl(p.avatar_url);
        setResumeUrl(p.resume_url);
        setLoaded(true);
      } catch (err) {
        if (err instanceof ApiError && err.message === UNAUTHORIZED) {
          router.replace("/admin/login");
          return;
        }
        if (!cancelled) setLoadError(err instanceof Error ? err.message : "Failed to load profile");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  function touch() {
    setSavedNote(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFieldErrors({});
    const input: ProfileInput = {
      name: name.trim(),
      headline: headline.trim(),
      bio,
      location: location.trim(),
      email: email.trim(),
      avatar_url: avatarUrl.trim(),
      resume_url: resumeUrl.trim(),
    };
    try {
      const saved = await updateProfile(input);
      setSavedNote(`Saved ${new Date().toLocaleTimeString()}`);
      setAvatarUrl(saved.avatar_url);
      setResumeUrl(saved.resume_url);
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
      <AdminPage title="Profile" width={FORM_WIDTH}>
        <ErrorNote>{loadError}</ErrorNote>
      </AdminPage>
    );
  }

  if (!loaded) {
    return (
      <div className="px-5 py-10 md:px-8">
        <LoadingLine />
      </div>
    );
  }

  return (
    <AdminPage
      eyebrow="Settings"
      title="Profile"
      width={FORM_WIDTH}
      actions={
        <span role="status" className="font-mono text-xs text-pencil">
          {saving ? "Saving…" : savedNote}
        </span>
      }
    >
      {error && <ErrorNote>{error}</ErrorNote>}

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Field label="Name" htmlFor="p-name" error={fieldErrors.name}>
            <input
              id="p-name"
              aria-invalid={fieldErrors.name ? true : undefined}
              aria-describedby={fieldErrors.name ? "p-name-error" : undefined}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                touch();
              }}
              className={fieldCls(fieldErrors.name)}
            />
          </Field>
          <Field label="Email" htmlFor="p-email" error={fieldErrors.email}>
            <input
              id="p-email"
              aria-invalid={fieldErrors.email ? true : undefined}
              aria-describedby={fieldErrors.email ? "p-email-error" : undefined}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                touch();
              }}
              className={fieldCls(fieldErrors.email)}
            />
          </Field>
          <Field label="Headline" htmlFor="p-headline" error={fieldErrors.headline}>
            <input
              id="p-headline"
              aria-invalid={fieldErrors.headline ? true : undefined}
              aria-describedby={fieldErrors.headline ? "p-headline-error" : undefined}
              value={headline}
              onChange={(e) => {
                setHeadline(e.target.value);
                touch();
              }}
              className={fieldCls(fieldErrors.headline)}
            />
          </Field>
          <Field label="Location" htmlFor="p-location" error={fieldErrors.location}>
            <input
              id="p-location"
              aria-invalid={fieldErrors.location ? true : undefined}
              aria-describedby={fieldErrors.location ? "p-location-error" : undefined}
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                touch();
              }}
              className={fieldCls(fieldErrors.location)}
            />
          </Field>
        </div>

        <Field label="Avatar URL" htmlFor="p-avatar" error={fieldErrors.avatar_url}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="flex flex-1 gap-2">
              <input
                id="p-avatar"
                aria-invalid={fieldErrors.avatar_url ? true : undefined}
                aria-describedby={fieldErrors.avatar_url ? "p-avatar-error" : undefined}
                value={avatarUrl}
                onChange={(e) => {
                  setAvatarUrl(e.target.value);
                  touch();
                }}
                placeholder="https://…"
                className={fieldCls(fieldErrors.avatar_url, { mono: true })}
              />
              <PillButton
                still
                size="sm"
                variant="secondary"
                className="shrink-0 self-start border border-ink/30"
                onClick={() => setPickingAvatar(true)}
              >
                Pick
              </PillButton>
            </div>
            <AvatarPreview src={avatarUrl} name={name} />
          </div>
        </Field>

        <Field label="Resume URL" htmlFor="p-resume" error={fieldErrors.resume_url}>
          <input
            id="p-resume"
            aria-invalid={fieldErrors.resume_url ? true : undefined}
            aria-describedby={fieldErrors.resume_url ? "p-resume-error" : undefined}
            value={resumeUrl}
            onChange={(e) => {
              setResumeUrl(e.target.value);
              touch();
            }}
            placeholder="https://… (or leave blank to use the R2 resume)"
            className={fieldCls(fieldErrors.resume_url, { mono: true })}
          />
        </Field>

        <Field label="Bio (markdown)" htmlFor="p-bio" error={fieldErrors.bio}>
          <textarea
            id="p-bio"
            aria-invalid={fieldErrors.bio ? true : undefined}
            aria-describedby={fieldErrors.bio ? "p-bio-error" : undefined}
            value={bio}
            onChange={(e) => {
              setBio(e.target.value);
              touch();
            }}
            rows={8}
            className={`${fieldCls(fieldErrors.bio, { mono: true })} resize-y leading-relaxed`}
          />
        </Field>

        <PillButton type="submit" still disabled={saving}>
          {saving ? "Saving…" : "Save profile"}
        </PillButton>
      </form>

      <ImagePicker
        open={pickingAvatar}
        onClose={() => setPickingAvatar(false)}
        onSelect={(url) => {
          setAvatarUrl(url);
          touch();
          setPickingAvatar(false);
        }}
      />
    </AdminPage>
  );
}

// SCRUM-82 — Live preview of how the avatar will render in the Hero / About.
// Shown as an untilted polaroid frame. The avatar img remounts when `src`
// changes (keyed below) so its own error state resets without a side-effect.
function AvatarPreview({ src, name }: { src: string; name: string }) {
  const trimmed = src.trim();
  const isStubUrl = !trimmed || trimmed.includes("example.com");

  return (
    <div className="flex items-start gap-4">
      <div className="shrink-0 border border-ink/15 bg-sheet p-2 pb-6 shadow-paper">
        <div className="flex h-28 w-28 items-center justify-center overflow-hidden bg-paper">
          {isStubUrl ? (
            <AvatarFallback />
          ) : (
            <AvatarImage key={trimmed} src={trimmed} alt={name || "avatar preview"} />
          )}
        </div>
      </div>
      <div className="mt-1 flex flex-col">
        <p className="font-mono text-xs text-pencil">Live preview</p>
        <p className="mt-1 max-w-[18ch] text-xs leading-snug text-pencil">
          Matches the Hero / About photo. Empty or broken URLs render the{" "}
          <code className="font-mono">[avatar]</code> fallback.
        </p>
      </div>
    </div>
  );
}

function AvatarFallback() {
  return <span className="font-mono text-xs font-bold text-pencil">[avatar]</span>;
}

function AvatarImage({ src, alt }: { src: string; alt: string }) {
  const [errored, setErrored] = useState(false);
  if (errored) return <AvatarFallback />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onLoad={(e) => {
        if (e.currentTarget.naturalWidth === 0) setErrored(true);
      }}
      onError={() => setErrored(true)}
      className="h-full w-full object-cover"
    />
  );
}
