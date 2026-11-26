"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { AdminPage, ErrorNote } from "@/components/admin/workbench";
import { cn } from "@/lib/utils";

// Counts returned by GET /api/v1/admin/stats (proxied via /api/admin/stats).
type Stats = {
  total_posts: number;
  published_posts: number;
  draft_posts: number;
  total_projects: number;
};

// Card order leads with the two numbers an editor scans first (what's live,
// what's still a draft). A highlighter-coloured dot colour-codes them.
const CARDS: { key: keyof Stats; label: string; accent: string }[] = [
  { key: "published_posts", label: "Published posts", accent: "bg-highlight-mint" },
  { key: "draft_posts", label: "Drafts", accent: "bg-highlight-pink" },
  { key: "total_posts", label: "Total posts", accent: "bg-ink" },
  { key: "total_projects", label: "Projects", accent: "bg-ink" },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // Same-origin call; the BFF route attaches the JWT cookie as a Bearer
        // header. A 401 means the session is gone — bounce to login.
        const res = await fetch("/api/admin/stats", { cache: "no-store" });
        if (res.status === 401) {
          router.replace("/admin/login");
          return;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as Stats;
        if (!cancelled) setStats(data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <AdminPage eyebrow="Overview" title="Dashboard">
      {error ? (
        <ErrorNote>Couldn’t load stats: {error}</ErrorNote>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {CARDS.map((card) => (
            <div
              key={card.key}
              className="rounded-card border border-ink/15 bg-sheet px-4 py-5 shadow-paper"
            >
              <p className="font-mono text-4xl font-bold tabular-nums md:text-5xl">
                {stats ? stats[card.key] : "—"}
              </p>
              <p className="mt-2 text-sm text-pencil">
                <span
                  aria-hidden="true"
                  className={cn("mr-2 inline-block h-2.5 w-2.5 rounded-full border border-ink/50 align-baseline", card.accent)}
                />
                {card.label}
              </p>
            </div>
          ))}
        </div>
      )}
    </AdminPage>
  );
}
