import type { Experience } from "@/lib/api";

import { Markdown } from "./markdown/markdown";

// "2024-06-01" -> "Jun 2024". Parsed as UTC so the day never rolls back a month
// in negative-offset timezones.
function formatMonthYear(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

// A null end_date means the role is current.
function dateRange(start: string, end: string | null): string {
  return `${formatMonthYear(start)} — ${end ? formatMonthYear(end) : "Present"}`;
}

// Diary entries on the ruled right page (SCRUM-111). Must be rendered inside a
// ruled, overflow-clip page that sets --rule and starts its content on a rule
// boundary (inside-cover.tsx does). Every header line is exactly one rule
// high, so all text sits on the rules; the description reuses the `reading`
// markdown density, which is rule-aligned. Nothing here tilts.
export function ExperienceTimeline({ entries }: { entries: Experience[] }) {
  if (entries.length === 0) return null;

  return (
    <ol className="m-0 list-none p-0">
      {entries.map((e) => {
        const hasBody = e.description.trim() !== "";
        return (
          <li key={e.id} className={hasBody ? undefined : "pb-(--rule)"}>
            <p className="font-mono text-[13px] leading-(--rule) text-pencil">
              {dateRange(e.start_date, e.end_date)}
              {e.end_date === null ? (
                <span className="ml-2 rounded-[4px] bg-highlight-mint on-color px-2 py-0.5 text-ink">
                  now
                </span>
              ) : null}
            </p>
            <h3 className="font-display text-[22px] leading-(--rule) font-extrabold text-ink md:text-[26px]">
              {e.role}
            </h3>
            <p className="text-base leading-(--rule) text-pencil md:text-[17px]">
              {e.company}
              {e.location ? ` · ${e.location}` : ""}
            </p>
            {hasBody ? (
              <div className="md:[&>div]:text-[18px]">
                <Markdown density="reading" body={e.description} />
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
