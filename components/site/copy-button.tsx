"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

// Copy-to-clipboard pill on a code printout. Client island so the surrounding
// code block can stay a server component.
export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable (e.g. insecure context): fail silently.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-sheet px-3 font-mono text-xs text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-code-ink"
    >
      {copied ? (
        <Check strokeWidth={2.5} className="size-3.5" aria-hidden />
      ) : (
        <Copy strokeWidth={2.5} className="size-3.5" aria-hidden />
      )}
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      <span className="sr-only"> code</span>
    </button>
  );
}
