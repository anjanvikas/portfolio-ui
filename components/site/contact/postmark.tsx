import { POSTMARK_TEXT } from "./content";

// Decorative ink postmark (SCRUM-111). The success state is announced by the
// form's live region, so this is hidden from assistive tech.
export function Postmark({ date, className }: { date: string; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="132"
      height="132"
      viewBox="0 0 132 132"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      className={className}
    >
      <circle cx="66" cy="66" r="52" />
      <circle cx="66" cy="66" r="44" strokeWidth="1.5" />
      <text
        x="66"
        y="62"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="var(--font-jetbrains-mono), monospace"
        fontWeight="500"
        fontSize="17"
      >
        {POSTMARK_TEXT}
      </text>
      <text
        x="66"
        y="82"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="var(--font-jetbrains-mono), monospace"
        fontSize="11"
      >
        {date}
      </text>
      <path d="M118 48 C 130 46, 140 52, 150 50" strokeWidth="2.5" />
      <path d="M120 62 C 132 60, 142 66, 152 64" strokeWidth="2.5" />
    </svg>
  );
}

/** "26 NOV 2026", from the visitor's clock. */
export function postmarkDate(d: Date = new Date()): string {
  const day = d.getDate();
  const mon = d.toLocaleDateString("en-GB", { month: "short" }).toUpperCase();
  return `${day} ${mon} ${d.getFullYear()}`;
}
