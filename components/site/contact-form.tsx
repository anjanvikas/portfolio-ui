"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { submitContact, type ContactInput } from "@/lib/api";
import { withTilt } from "@/lib/tilt";
import { cn } from "@/lib/utils";

import {
  EMAIL_NOTE,
  MESSAGE_PLACEHOLDER,
  SALUTATION,
  SEND_ANOTHER,
  STAMP_LABEL,
  STAMP_PENDING,
  SUCCESS_BODY,
  SUCCESS_TITLE,
} from "./contact/content";
import { Postmark, postmarkDate } from "./contact/postmark";
import { PILL_HOP_CLASSES } from "./parts/motion";
import { StickyNote } from "./parts/sticky-note";

type Field = keyof ContactInput;
type Errors = Partial<Record<Field, string>>;
type Phase = "writing" | "postmarked" | "sent";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
// Mirrors the Go handler's cap (UTF-8 bytes, after trim).
const MAX_MESSAGE_BYTES = 5000;
const SLIDE_MS = 500;

// Client-side validation mirrors the backend so the user gets instant inline
// feedback; the server re-validates and is the source of truth.
function validate(values: ContactInput): Errors {
  const e: Errors = {};
  if (!values.name.trim()) e.name = "Name is required.";
  if (!values.email.trim()) e.email = "Email is required.";
  else if (!EMAIL_RE.test(values.email.trim()))
    e.email = "Enter a valid email address.";
  if (!values.message.trim()) e.message = "Message is required.";
  else if (new TextEncoder().encode(values.message.trim()).length > MAX_MESSAGE_BYTES)
    e.message = "Message is too long.";
  return e;
}

const EMPTY: ContactInput = { name: "", email: "", message: "" };

const LABEL =
  "block font-mono text-xs tracking-[0.08em] text-pencil uppercase";
const FOCUS =
  "focus-visible:bg-glow-yellow/25 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus";

// The postcard (SCRUM-111). Behaviour is unchanged from the old form: same
// fields, ids, validation and submitContact(). The card is not tilted (it is a
// form); only the stamp frame tilts, and the label inside it does not.
export function ContactForm() {
  const [values, setValues] = useState<ContactInput>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [phase, setPhase] = useState<Phase>("writing");
  const [stampDate, setStampDate] = useState("");
  const inflight = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const resetFocus = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (phase === "sent") headingRef.current?.focus();
    if (phase === "writing" && resetFocus.current) {
      resetFocus.current = false;
      messageRef.current?.focus();
    }
  }, [phase]);

  function update(field: Field, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
    // Clear a field's error as soon as the user edits it.
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inflight.current) return;
    setFormError(null);

    const trimmed: ContactInput = {
      name: values.name.trim(),
      email: values.email.trim(),
      message: values.message.trim(),
    };
    const found = validate(trimmed);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    inflight.current = true;
    setPending(true);
    const result = await submitContact(trimmed);
    inflight.current = false;
    setPending(false);

    if (result.ok) {
      setValues(EMPTY);
      setErrors({});
      setStampDate(postmarkDate());
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        setPhase("sent");
      } else {
        setPhase("postmarked");
        timer.current = window.setTimeout(() => setPhase("sent"), SLIDE_MS + 60);
      }
      return;
    }
    const fieldErrors = (result.fieldErrors ?? {}) as Errors;
    setErrors(fieldErrors);
    // A 400 with field errors is already explained inline: no generic banner.
    if (Object.keys(fieldErrors).length === 0) {
      setFormError(result.error ?? "Something went wrong. Please try again.");
    }
  }

  const done = phase !== "writing";

  return (
    <div>
      <p aria-live="polite" className="sr-only">
        {done ? SUCCESS_BODY : ""}
      </p>

      {phase === "sent" ? (
        <div className="flex flex-col items-start gap-9 sm:flex-row sm:items-center">
          <div aria-hidden="true" className="relative h-32 w-28 shrink-0">
            <div
              style={withTilt(3)}
              className="absolute top-2 left-2 h-28 w-24 rotate-(--tilt) rounded-[4px] border-2 border-line bg-highlight-yellow on-color shadow-[0_0_0_5px_var(--sheet),0_0_0_7px_var(--foreground)]"
            />
            <Postmark
              date={stampDate}
              className="absolute -top-0.5 -left-2.5 -rotate-[14deg] text-pen-red"
            />
          </div>
          <StickyNote
            color="mint"
            tilt={-1.5}
            fastener="tape"
            fastenerColor="yellow"
            lift={false}
            className="w-full max-w-[460px] px-7 pt-[38px] pb-[26px]"
          >
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="font-hand text-[40px] leading-none text-ink outline-hidden"
            >
              {SUCCESS_TITLE}
            </h2>
            <p className="mt-2.5 text-lg leading-[1.55] text-ink-body">
              {SUCCESS_BODY}
            </p>
            <button
              type="button"
              onClick={() => {
                resetFocus.current = true;
                setPhase("writing");
              }}
              className={cn(
                "mt-[18px] min-h-11 rounded-full border-2 border-line bg-sheet px-[22px] py-2.5 text-base font-semibold text-ink",
                PILL_HOP_CLASSES,
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
              )}
            >
              {SEND_ANOTHER}
            </button>
          </StickyNote>
        </div>
      ) : (
        <div className="-mx-2 overflow-x-clip px-2 pb-6">
          <form
            onSubmit={onSubmit}
            noValidate
            className={cn(
              "relative flex flex-col rounded-[10px] border-2 border-line bg-sheet shadow-paper md:flex-row",
              "motion-safe:transition-[translate,opacity] motion-safe:duration-500 motion-safe:ease-spring",
              phase === "postmarked" && "motion-safe:translate-x-[110%] motion-safe:opacity-0",
            )}
          >
            {/* left half: message on ruled lines */}
            <div className="min-w-0 px-5 pt-7 pb-8 md:flex-[1_1_55%] md:px-10 md:pt-9 md:pb-10">
              <p className="font-hand text-[32px] leading-10 text-ink">{SALUTATION}</p>
              <label htmlFor="message" className={cn(LABEL, "mt-1.5")}>
                Message
              </label>
              <textarea
                ref={messageRef}
                id="message"
                name="message"
                value={values.message}
                onChange={(e) => update("message", e.target.value)}
                placeholder={MESSAGE_PLACEHOLDER}
                aria-invalid={errors.message ? true : undefined}
                aria-describedby={errors.message ? "message-error" : undefined}
                className={cn(
                  "mt-1 block h-[calc(var(--rule)*7)] min-h-[calc(var(--rule)*6)] w-full resize-y rounded-none border-0 px-1 py-0 font-body text-lg leading-(--rule) text-ink-body outline-hidden [--rule:32px] placeholder:text-pencil md:text-xl md:[--rule:36px]",
                  "paper-ruled",
                  FOCUS,
                )}
              />
              <FieldError id="message-error" error={errors.message} />
            </div>

            <div
              aria-hidden="true"
              className="mx-0 my-7 hidden w-0 border-l-2 border-dashed border-ink/25 md:block"
            />

            {/* right half: address lines, then the stamp */}
            <div className="relative flex min-w-0 flex-col px-5 pt-0 pb-8 md:flex-[1_1_45%] md:px-10 md:pt-9 md:pb-10">
              <div className="md:pt-[116px]">
                <AddressLine
                  id="name"
                  label="Name"
                  placeholder="Your name"
                  value={values.name}
                  error={errors.name}
                  onChange={(v) => update("name", v)}
                  autoComplete="name"
                />
                <div className="mt-[26px]">
                  <AddressLine
                    id="email"
                    label="Email"
                    type="email"
                    placeholder="you@example.com"
                    value={values.email}
                    error={errors.email}
                    onChange={(v) => update("email", v)}
                    autoComplete="email"
                  />
                </div>
                <p className="mt-[18px] font-hand text-[22px] text-pencil">{EMAIL_NOTE}</p>
              </div>

              {formError ? (
                <p role="alert" className="mt-4 font-mono text-sm font-bold text-pen-red">
                  {formError}
                </p>
              ) : null}

              <div className="mt-6 flex justify-end md:absolute md:top-7 md:right-8 md:mt-0">
                <button
                  type="submit"
                  disabled={pending || done}
                  aria-disabled={pending || done}
                  style={withTilt(3)}
                  className={cn(
                    "block h-28 min-w-24 w-24 rotate-(--tilt) cursor-pointer border-0 bg-transparent p-0",
                    PILL_HOP_CLASSES,
                    "focus-visible:outline-2 focus-visible:outline-offset-[10px] focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-70",
                  )}
                >
                  <span className="relative flex size-full flex-col items-center justify-center gap-1.5 rounded-[4px] border-2 border-line bg-highlight-yellow on-color font-display font-extrabold text-ink shadow-[0_0_0_5px_var(--sheet),0_0_0_7px_var(--foreground)]">
                    <svg
                      aria-hidden="true"
                      focusable="false"
                      width="34"
                      height="34"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 11l18-8-8 18-2-8-8-2z" />
                    </svg>
                    <span className="text-lg">{pending ? STAMP_PENDING : STAMP_LABEL}</span>
                    {phase === "postmarked" ? (
                      <Postmark
                        date={stampDate}
                        className="absolute -top-2 -left-5 -rotate-[14deg] text-pen-red"
                      />
                    ) : null}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 font-mono text-xs font-bold text-pen-red">
      {error}
    </p>
  );
}

function AddressLine({
  id,
  label,
  value,
  error,
  onChange,
  type = "text",
  placeholder,
  autoComplete,
}: {
  id: Field;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          "mt-0.5 block h-11 w-full rounded-none border-0 border-b-2 bg-transparent px-1 font-display text-lg text-ink outline-hidden placeholder:text-pencil",
          error ? "border-pen-red" : "border-line-strong",
          FOCUS,
        )}
      />
      <FieldError id={`${id}-error`} error={error} />
    </div>
  );
}
