import { cn } from "@/lib/utils";

export function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-2 font-display text-xs font-bold uppercase tracking-wider">
        <span className="text-accent-2">— </span>
        {label}
      </p>
      {children}
      {error && <p className="mt-1 font-mono text-xs text-accent-2">{error}</p>}
    </div>
  );
}

export function fieldCls(error?: string) {
  return cn(
    "w-full border-2 border-ink bg-paper-2 px-3 py-2 font-mono text-sm outline-none focus:border-accent",
    error && "border-accent-2",
  );
}
