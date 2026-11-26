"use client";

import { useId, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";

import { fieldCls } from "@/components/admin/field";

// Tag chips + optional autocomplete, shared by the post and project editors.
// Keyboard: Enter adds the typed tag, Backspace on an empty input removes the
// last chip, ArrowDown from the input moves into the suggestion list and
// ArrowUp/ArrowDown walk it (suggestions are plain buttons, so Tab works too).
// Each chip's x is a real button with an accessible name.
export function TagInput({
  id,
  tags,
  suggestions = [],
  onChange,
  placeholder = "Type a tag, press Enter",
}: {
  id: string;
  tags: string[];
  suggestions?: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}) {
  const [query, setQuery] = useState("");
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return suggestions
      .filter(
        (s) =>
          s.toLowerCase().includes(q) &&
          !tags.some((t) => t.toLowerCase() === s.toLowerCase()),
      )
      .slice(0, 6);
  }, [query, suggestions, tags]);

  const trimmed = query.trim();
  const exactExists =
    matches.some((m) => m.toLowerCase() === trimmed.toLowerCase()) ||
    tags.some((t) => t.toLowerCase() === trimmed.toLowerCase());
  const showList = matches.length > 0 || (trimmed !== "" && !exactExists);

  function add(name: string) {
    const v = name.trim();
    if (!v) return;
    if (!tags.some((t) => t.toLowerCase() === v.toLowerCase())) {
      onChange([...tags, v]);
    }
    setQuery("");
    inputRef.current?.focus();
  }

  function moveFocus(from: Element | null, delta: 1 | -1) {
    const buttons = Array.from(listRef.current?.querySelectorAll("button") ?? []);
    if (buttons.length === 0) return;
    const i = from ? buttons.indexOf(from as HTMLButtonElement) : -1;
    const next = i + delta;
    if (next < 0) inputRef.current?.focus();
    else buttons[Math.min(next, buttons.length - 1)].focus();
  }

  return (
    <div>
      {tags.length > 0 && (
        <ul aria-label="Selected tags" className="mb-2 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-highlight-sky px-2.5 py-0.5 font-mono text-xs text-ink"
            >
              {tag}
              <button
                type="button"
                aria-label={`Remove tag ${tag}`}
                onClick={() => onChange(tags.filter((t) => t !== tag))}
                className="rounded-full p-0.5 text-ink transition-colors hover:bg-ink/10"
              >
                <X className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        id={id}
        ref={inputRef}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add(query);
          } else if (e.key === "Backspace" && query === "" && tags.length > 0) {
            onChange(tags.slice(0, -1));
          } else if (e.key === "ArrowDown" && showList) {
            e.preventDefault();
            moveFocus(null, 1);
          }
        }}
        aria-controls={showList ? listId : undefined}
        placeholder={placeholder}
        className={fieldCls(false, { mono: true })}
      />
      {showList && (
        <ul
          id={listId}
          ref={listRef}
          aria-label="Tag suggestions"
          className="mt-1 overflow-hidden rounded-md border border-ink/20 bg-sheet"
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              moveFocus(document.activeElement, e.key === "ArrowDown" ? 1 : -1);
            }
          }}
        >
          {matches.map((m) => (
            <li key={m}>
              <button
                type="button"
                onClick={() => add(m)}
                className="block w-full px-3 py-1.5 text-left font-mono text-sm transition-colors hover:bg-highlight-yellow/40 focus-visible:bg-highlight-yellow/40"
              >
                {m}
              </button>
            </li>
          ))}
          {trimmed && !exactExists && (
            <li>
              <button
                type="button"
                onClick={() => add(query)}
                className="block w-full px-3 py-1.5 text-left font-mono text-sm transition-colors hover:bg-highlight-yellow/40 focus-visible:bg-highlight-yellow/40"
              >
                + create “{trimmed}”
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
