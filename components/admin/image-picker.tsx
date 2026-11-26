"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

import { AssetUpload } from "@/components/admin/asset-upload";
import { Field, fieldCls } from "@/components/admin/field";
import { AssetTileFrame } from "@/components/admin/asset-tile";
import { EmptyState, ErrorNote, LoadingLine } from "@/components/admin/workbench";
import { PillButton } from "@/components/site/parts/pill-button";
import { ApiError, UNAUTHORIZED, type Asset, fetchAssets } from "@/lib/admin-assets";

// ImagePicker is the modal the editor opens to insert an image. It lists the
// uploaded image assets as an untilted contact sheet, lets the admin upload
// new ones inline, and calls onSelect(url, alt) when one is chosen. The caller
// decides what to do with the URL (insert ![alt](url) into the body, or set it
// as the cover).
//
// It is a native <dialog> opened with showModal(): the browser traps focus,
// makes the page inert and routes Esc through the `cancel` event. In the alt
// step Esc returns to the grid; otherwise it closes. Focus goes back to the
// opener on close.
//
// withAltPrompt: when true (body insert, SCRUM-83), a second step lets the
// admin enter alt text before the asset is committed. The empty string is a
// valid choice (decorative image). When false (cover / avatar picker), the
// modal selects immediately and alt is "".
export function ImagePicker({
  open,
  onClose,
  onSelect,
  withAltPrompt = false,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string, alt: string) => void;
  withAltPrompt?: boolean;
}) {
  const [assets, setAssets] = useState<Asset[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<Asset | null>(null);
  const [altText, setAltText] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const altInputRef = useRef<HTMLInputElement | null>(null);
  // Set once the first tile has taken focus for the current grid view.
  const gridFocused = useRef(false);

  // Open / close the native dialog from the `open` prop.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      openerRef.current = document.activeElement as HTMLElement | null;
      gridFocused.current = false;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      setError(null);
      try {
        const data = await fetchAssets();
        if (!cancelled) setAssets(data);
      } catch (err) {
        if (err instanceof ApiError && err.message === UNAUTHORIZED) {
          if (!cancelled) setError("Session expired. Reload and sign in again.");
          return;
        }
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load assets");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  const images = (assets ?? []).filter((a) => a.type.startsWith("image/"));
  const hasImages = images.length > 0;

  // Initial focus: first tile in the grid, the alt input in the alt step.
  useEffect(() => {
    if (!open) return;
    if (pending) {
      altInputRef.current?.focus();
      return;
    }
    if (hasImages && !gridFocused.current) {
      gridFocused.current = true;
      gridRef.current?.querySelector("button")?.focus();
    }
  }, [open, pending, hasImages]);

  function backToGrid() {
    setPending(null);
    setAltText("");
    gridFocused.current = false;
  }

  // Fires after the dialog closes by any route (Esc, backdrop, Close, or the
  // parent flipping `open`): reset the sub-step, tell the parent, hand focus
  // back to whatever opened us.
  const onDialogClose = useCallback(() => {
    setPending(null);
    setAltText("");
    onClose();
    const opener = openerRef.current;
    openerRef.current = null;
    // Only reclaim focus if it is nowhere useful (body) or still in the dialog.
    const active = document.activeElement;
    const lost = !active || active === document.body || dialogRef.current?.contains(active);
    if (opener && document.contains(opener) && lost) opener.focus();
  }, [onClose]);

  function onAssetClicked(asset: Asset) {
    if (withAltPrompt) {
      // Pre-fill alt from the filename (sans extension, sanitised) as a
      // default the admin can refine.
      const base = asset.filename.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
      setPending(asset);
      setAltText(base);
      return;
    }
    onSelect(asset.url, "");
  }

  function confirmAlt() {
    if (!pending) return;
    onSelect(pending.url, altText);
    setPending(null);
    setAltText("");
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="image-picker-title"
      onClose={onDialogClose}
      onCancel={(e) => {
        // Esc in the alt step goes back to the grid instead of closing.
        if (pending) {
          e.preventDefault();
          backToGrid();
        }
      }}
      onClick={(e) => {
        // A click on the backdrop lands on the <dialog> element itself.
        if (e.target === dialogRef.current) dialogRef.current?.close();
      }}
      className="m-auto max-h-[85vh] w-[calc(100%-2rem)] max-w-3xl overflow-hidden rounded-card border border-ink/15 bg-paper p-0 text-ink shadow-lift backdrop:bg-black/50"
    >
      {open && (
        <div className="flex max-h-[85vh] flex-col">
          <header className="flex items-center justify-between border-b border-rule-blue bg-sheet px-5 py-3">
            <h2 id="image-picker-title" className="font-display text-lg font-bold">
              {pending ? "Add alt text" : "Insert image"}
            </h2>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close"
              className="rounded-full border border-ink/30 p-1.5 transition-colors hover:bg-margin-red"
            >
              <X className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
            </button>
          </header>

          {pending ? (
            <div className="overflow-y-auto p-5">
              <div className="flex flex-col items-start gap-5 md:flex-row md:gap-6">
                <div className="w-full max-w-60 shrink-0">
                  <AssetTileFrame>
                    <Image
                      src={pending.url}
                      alt={pending.filename}
                      width={240}
                      height={240}
                      unoptimized
                      className="block h-auto w-full object-cover"
                    />
                    <span className="mt-2 block truncate font-mono text-xs text-pencil">
                      {pending.filename}
                    </span>
                  </AssetTileFrame>
                </div>
                <div className="flex w-full flex-1 flex-col">
                  <Field label="Alt text" htmlFor="alt-text">
                    <input
                      id="alt-text"
                      ref={altInputRef}
                      value={altText}
                      onChange={(e) => setAltText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          confirmAlt();
                        }
                      }}
                      placeholder="Describe the image for screen readers…"
                      className={fieldCls(false)}
                    />
                  </Field>
                  <p className="mt-2 text-xs text-pencil">
                    Leave blank for a decorative image. Otherwise describe what&apos;s in the
                    picture. This also becomes the inline caption.
                  </p>
                  <div className="mt-5 flex gap-3">
                    <PillButton still size="sm" onClick={confirmAlt}>
                      Insert
                    </PillButton>
                    <PillButton
                      still
                      size="sm"
                      variant="secondary"
                      className="border border-ink/30"
                      onClick={backToGrid}
                    >
                      Back
                    </PillButton>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-y-auto p-5">
              <AssetUpload
                onUploaded={(a) => {
                  // Keep focus where it is (the upload button) after an upload.
                  gridFocused.current = true;
                  setAssets((prev) => [a, ...(prev ?? []).filter((x) => x.id !== a.id)]);
                }}
                accept="image/*"
                className="mb-6"
              />

              {error && <ErrorNote>{error}</ErrorNote>}

              {assets === null && !error ? (
                <LoadingLine />
              ) : images.length === 0 ? (
                <EmptyState title="No images yet">Upload one above to insert it.</EmptyState>
              ) : (
                <ul
                  ref={gridRef}
                  aria-label="Images"
                  className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4"
                >
                  {images.map((asset) => (
                    <li key={asset.id}>
                      <button
                        type="button"
                        onClick={() => onAssetClicked(asset)}
                        title={`Insert ${asset.filename}`}
                        className="block w-full rounded-sm text-left"
                      >
                        <AssetTileFrame interactive>
                          <span className="block aspect-square overflow-hidden">
                            <Image
                              src={asset.url}
                              alt=""
                              width={160}
                              height={160}
                              unoptimized
                              className="h-full w-full object-cover"
                            />
                          </span>
                          <span className="mt-2 block truncate font-mono text-xs text-pencil">
                            {asset.filename}
                          </span>
                        </AssetTileFrame>
                        <span className="sr-only">Insert {asset.filename}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
