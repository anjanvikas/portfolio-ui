import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

// Workbench kit: server-compatible, stateless. Notebook paper and ink, tuned
// for work (no tilts, no decorative motion).

// One width for list pages, one for form pages. Pages are left-aligned (no
// mx-auto) so the title sits at the same x on every tab.
export const LIST_WIDTH = "max-w-5xl";
export const FORM_WIDTH = "max-w-3xl";

export function AdminPage({
  eyebrow,
  title,
  actions,
  children,
  width = LIST_WIDTH,
}: {
  eyebrow?: string;
  title: string;
  actions?: ReactNode;
  children: ReactNode;
  width?: string;
}) {
  return (
    <div className={cn("px-5 py-8 md:px-8 md:py-10", width)}>
      <header className="mb-8 flex items-end justify-between gap-4">
        <div>
          {eyebrow && <p className="font-mono text-xs text-pencil">{eyebrow}</p>}
          <h1 id="admin-page-title" tabIndex={-1} className="font-display text-3xl font-bold">
            {title}
          </h1>
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </header>
      {children}
    </div>
  );
}

/* ---- Ledger: one entry per rule ---- */

export const ledgerWrapCls =
  "overflow-x-auto rounded-card border border-ink/15 bg-sheet shadow-paper max-lg:overflow-visible max-lg:border-0 max-lg:bg-transparent max-lg:shadow-none";
// Below md the table collapses to stacked cards (no hidden columns, no lost
// actions): thead goes sr-only, each row is a wrapping flex card.
export const ledgerCls = "w-full border-collapse text-left max-lg:block";
export const ledgerBodyCls = "max-lg:block max-lg:space-y-3";
export const ledgerHeadRowCls = "border-b border-rule-blue max-lg:sr-only";
export const ledgerThCls =
  "px-4 py-2 font-mono text-xs font-semibold text-pencil first:border-l first:border-margin-red first:pl-5";
export const ledgerRowCls =
  "border-b border-rule-blue align-middle transition-colors last:border-b-0 hover:bg-paper max-lg:flex max-lg:flex-wrap max-lg:items-center max-lg:rounded-card max-lg:border max-lg:border-ink/15 max-lg:bg-sheet max-lg:py-2 max-lg:shadow-paper";
export const ledgerTdCls =
  "h-(--rule) px-4 py-2.5 first:border-l first:border-margin-red first:pl-5 max-lg:h-auto max-lg:py-1 max-lg:first:w-full";
export const ledgerMonoCls = "min-w-28 whitespace-nowrap font-mono text-sm tabular-nums text-pencil";

export function Ledger({
  columns,
  children,
  caption,
}: {
  columns: { label: string; align?: "right"; srOnly?: boolean }[];
  children: ReactNode;
  caption: string;
}) {
  return (
    <div className={ledgerWrapCls}>
      <table className={ledgerCls}>
        <caption className="sr-only">{caption}</caption>
        <thead className="max-lg:block">
          <tr className={ledgerHeadRowCls}>
            {columns.map((c) => (
              <th
                key={c.label}
                scope="col"
                className={cn(ledgerThCls, c.align === "right" && "text-right")}
              >
                <span className={c.srOnly ? "sr-only" : undefined}>{c.label}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={ledgerBodyCls}>{children}</tbody>
      </table>
    </div>
  );
}

export function LedgerRow({ className, ...rest }: ComponentProps<"tr">) {
  return <tr {...rest} className={cn(ledgerRowCls, className)} />;
}

export function LedgerCell({
  children,
  mono,
  align,
  className,
}: {
  children: ReactNode;
  mono?: boolean;
  align?: "right";
  className?: string;
}) {
  return (
    <td
      className={cn(
        ledgerTdCls,
        mono && ledgerMonoCls,
        align === "right" && "text-right max-lg:ml-auto",
        className,
      )}
    >
      {children}
    </td>
  );
}

/* ---- Badges ---- */

const badgeCls = "inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold";

export function StatusBadge({ status }: { status: "draft" | "published" }) {
  return (
    <span
      className={cn(
        badgeCls,
        status === "published"
          ? "bg-highlight-mint on-color"
          : "border border-pencil bg-transparent text-pencil",
      )}
    >
      {status === "published" ? "Published" : "Draft"}
    </span>
  );
}

export function FeaturedBadge() {
  return <span className={cn(badgeCls, "bg-highlight-yellow on-color")}>Featured</span>;
}

/* ---- States ---- */

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-card border border-ink/15 bg-sheet px-6 py-12 text-center shadow-paper">
      <p className="font-hand text-3xl text-ink">{title}</p>
      {children && <p className="mt-2 text-sm text-pencil">{children}</p>}
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="mb-6 rounded-md border-l-4 border-margin-red bg-sticky-pink on-color px-4 py-3 text-sm text-ink"
    >
      {children}
    </p>
  );
}

export function LoadingLine() {
  return (
    <p role="status" className="font-mono text-sm text-pencil">
      Loading…
    </p>
  );
}

export const ledgerLinkCls =
  "font-display font-semibold text-ink decoration-highlight-yellow decoration-2 underline-offset-4 transition-colors hover:bg-glow-yellow/40 hover:underline focus-visible:underline";
