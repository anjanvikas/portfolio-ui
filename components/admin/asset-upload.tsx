"use client";

import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";

import { type Asset, uploadAsset } from "@/lib/admin-assets";
import { cn } from "@/lib/utils";

type UploadItem = {
  name: string;
  progress: number; // 0..1
  status: "uploading" | "done" | "error";
  error?: string;
};

// AssetUpload is the shared drag-and-drop zone: drop or browse to upload files
// straight to R2 (via presign), with a per-file progress bar and inline error
// handling. Each successful upload fires onUploaded with the registered Asset.
export function AssetUpload({
  onUploaded,
  accept = "image/*",
  className,
}: {
  onUploaded: (asset: Asset) => void;
  accept?: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [items, setItems] = useState<UploadItem[]>([]);

  function updateItem(name: string, patch: Partial<UploadItem>) {
    setItems((prev) => prev.map((it) => (it.name === name ? { ...it, ...patch } : it)));
  }

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const list = Array.from(files);
    setItems((prev) => [
      ...prev.filter((it) => it.status !== "done"),
      ...list.map((f) => ({ name: f.name, progress: 0, status: "uploading" as const })),
    ]);

    // Upload sequentially so progress reads cleanly and we don't hammer R2.
    for (const file of list) {
      try {
        const asset = await uploadAsset(file, (p) => updateItem(file.name, { progress: p }));
        updateItem(file.name, { progress: 1, status: "done" });
        onUploaded(asset);
      } catch (err) {
        updateItem(file.name, {
          status: "error",
          error: err instanceof Error ? err.message : "Upload failed",
        });
      }
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-2 rounded-card border border-dashed border-ink/30 px-6 py-10 text-center text-ink shadow-paper transition-colors",
          dragging ? "bg-glow-sky/30" : "bg-sheet hover:bg-paper",
        )}
      >
        <UploadCloud className="h-7 w-7" strokeWidth={2} aria-hidden="true" />
        <span className="font-display text-base font-bold">Drop files or click to upload</span>
        <span className="font-mono text-xs text-pencil">
          Uploaded directly to R2 · {accept === "image/*" ? "images" : accept}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = ""; // allow re-selecting the same file
        }}
      />

      {items.length > 0 && (
        <ul
          aria-label="Uploads"
          className="mt-3 overflow-hidden rounded-card border border-ink/15 bg-sheet shadow-paper"
        >
          {items.map((it) => (
            <li key={it.name} className="border-b border-rule-blue px-3 py-2 last:border-b-0">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate font-mono text-xs tabular-nums">{it.name}</span>
                <span
                  className={cn(
                    "font-mono text-xs",
                    it.status === "error" ? "text-pen-red" : "text-pencil",
                  )}
                >
                  {it.status === "done" ? (
                    <span className="rounded-full bg-highlight-mint on-color px-2 py-0.5 font-sans font-semibold text-ink">
                      Uploaded
                    </span>
                  ) : it.status === "error" ? (
                    "Failed"
                  ) : (
                    `${Math.round(it.progress * 100)}%`
                  )}
                </span>
              </div>
              {it.status !== "error" ? (
                <div
                  role="progressbar"
                  aria-label={`${it.status === "done" ? "Uploaded" : "Uploading"} ${it.name}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(it.progress * 100)}
                  className="mt-1.5 h-1.5 w-full rounded-full bg-paper"
                >
                  <div
                    className="h-full rounded-full bg-ink transition-[width]"
                    style={{ width: `${Math.round(it.progress * 100)}%` }}
                  />
                </div>
              ) : (
                <p role="alert" className="mt-1 font-mono text-xs text-pen-red">
                  {it.error}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
