import { cn } from "@/lib/utils";

// The single admin field kit. `Field` renders a real <label htmlFor>; callers
// give the control the matching `id` and, on error, `aria-invalid` plus
// `aria-describedby={`${id}-error`}`; a `hint` renders as `${id}-hint`, add it to
// `aria-describedby` too.
//
export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const labelCls = "mb-1.5 block font-mono text-xs font-semibold text-ink";
  const meta = (
    <>
      {hint && (
        <p id={`${htmlFor}-hint`} className="mb-1.5 -mt-1 text-xs text-pencil">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p
          id={`${htmlFor}-error`}
          className="mt-1 font-mono text-xs text-pen-red"
        >
          {error}
        </p>
      )}
    </>
  );
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={labelCls}>
        {label}
      </label>
      {meta}
    </div>
  );
}

export function fieldCls(
  error?: string | boolean,
  opts?: { mono?: boolean },
) {
  return cn(
    "w-full rounded-md border border-line-strong bg-sheet px-3 py-2 text-sm text-ink placeholder:text-pencil transition-colors focus-visible:border-line focus-visible:bg-glow-yellow/25",
    opts?.mono && "font-mono",
    error && "border-pen-red",
  );
}
