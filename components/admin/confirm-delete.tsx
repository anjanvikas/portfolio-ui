"use client";

import { useEffect, useRef, useState } from "react";

import { PillButton } from "@/components/site/parts/pill-button";

// Two-step destructive action. The confirm state overlays the trigger so the
// row never changes width or wraps when it opens. Focus moves to Cancel
// when the confirm opens and back to the trigger on cancel (Esc cancels too);
// after a successful delete the row unmounts and focus goes to the page
// heading. `label` names the record for assistive tech.
export function ConfirmDelete({
  onConfirm,
  busy = false,
  label,
}: {
  onConfirm: () => void | Promise<void>;
  busy?: boolean;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const restore = useRef(false);

  useEffect(() => {
    if (open) cancelRef.current?.focus();
    else if (restore.current) {
      restore.current = false;
      triggerRef.current?.focus();
    }
  }, [open]);

  function cancel() {
    restore.current = true;
    setOpen(false);
  }

  async function confirm() {
    await onConfirm();
    setTimeout(() => {
      if (!groupRef.current?.isConnected) {
        document.getElementById("admin-page-title")?.focus();
      }
    }, 0);
  }

  return (
    <div className="relative inline-block">
      {/* The trigger always holds the row's layout; the confirm state overlays
          it (right-aligned) so the row never reflows or exceeds its card. */}
      <div className={open ? "invisible" : undefined} inert={open}>
        <PillButton
          ref={triggerRef}
          still
          size="sm"
          variant="secondary"
          aria-label={`Delete ${label}`}
          onClick={() => setOpen(true)}
          className="border border-ink/30"
        >
          Delete
        </PillButton>
      </div>
      {open && (
        <div
          ref={groupRef}
          className="absolute inset-y-0 right-0 z-10 flex items-center gap-2 bg-sheet pl-3"
          role="group"
          aria-label={`Confirm delete ${label}`}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              cancel();
            }
          }}
        >
          <span className="font-mono text-xs text-pencil">Delete?</span>
          <PillButton
            ref={cancelRef}
            still
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={cancel}
            className="border border-ink/30"
          >
            Cancel
          </PillButton>
          <PillButton
            still
            size="sm"
            variant="danger"
            disabled={busy}
            aria-label={`Confirm delete ${label}`}
            onClick={() => void confirm()}
          >
            {busy ? "Deleting…" : "Delete"}
          </PillButton>
        </div>
      )}
    </div>
  );
}
