"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, Copy, FileText, Image as ImageIcon } from "lucide-react";

import { AssetUpload } from "@/components/admin/asset-upload";
import { AssetTileFrame } from "@/components/admin/asset-tile";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { AdminPage, EmptyState, ErrorNote, LoadingLine } from "@/components/admin/workbench";
import { PillButton } from "@/components/site/parts/pill-button";
import {
  ApiError,
  UNAUTHORIZED,
  type Asset,
  deleteAsset,
  fetchAssets,
  formatBytes,
} from "@/lib/admin-assets";

export default function AdminAssetsPage() {
  const router = useRouter();
  const [assets, setAssets] = useState<Asset[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function onUnauthorized(err: unknown): boolean {
    if (err instanceof ApiError && err.message === UNAUTHORIZED) {
      router.replace("/admin/login");
      return true;
    }
    return false;
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchAssets();
        if (!cancelled) setAssets(data);
      } catch (err) {
        if (onUnauthorized(err)) return;
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load");
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  function onUploaded(asset: Asset) {
    // Prepend; replace any existing row with the same id (re-upload upserts).
    setAssets((prev) => [asset, ...(prev ?? []).filter((a) => a.id !== asset.id)]);
  }

  async function copyUrl(asset: Asset) {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset.id);
      setTimeout(() => setCopiedId((c) => (c === asset.id ? null : c)), 1500);
    } catch {
      setError("Could not copy to clipboard");
    }
  }

  async function onDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteAsset(id);
      setAssets((prev) => prev?.filter((a) => a.id !== id) ?? null);
    } catch (err) {
      if (onUnauthorized(err)) return;
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <AdminPage eyebrow="Media" title="Assets">
      <AssetUpload onUploaded={onUploaded} accept="image/*" className="mb-8" />

      {error && <ErrorNote>{error}</ErrorNote>}

      {assets === null && !error ? (
        <LoadingLine />
      ) : assets && assets.length === 0 ? (
        <EmptyState title="Nothing here yet">Upload an image above to populate the library.</EmptyState>
      ) : (
        <ul
          aria-label="Asset library"
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
        >
          {assets?.map((asset) => (
            <li key={asset.id}>
              <AssetTileFrame interactive>
                <Thumb asset={asset} />
                <span className="mt-2 block truncate font-display text-sm font-semibold" title={asset.filename}>
                  {asset.filename}
                </span>
                <span className="block font-mono text-xs tabular-nums text-pencil">
                  {formatBytes(asset.size)} · {asset.type || "—"}
                </span>
                <span className="block font-mono text-xs tabular-nums text-pencil">
                  {asset.created_at ?? "—"}
                </span>
                <span className="mt-2 flex flex-wrap items-center gap-2">
                  <PillButton
                    still
                    size="sm"
                    variant="secondary"
                    className="border border-ink/30"
                    aria-label={`${copiedId === asset.id ? "Copied" : "Copy URL"} for ${asset.filename}`}
                    onClick={() => copyUrl(asset)}
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="mr-1 h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="mr-1 h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                        Copy URL
                      </>
                    )}
                  </PillButton>
                  <ConfirmDelete
                    label={asset.filename}
                    busy={deletingId === asset.id}
                    onConfirm={() => onDelete(asset.id)}
                  />
                </span>
              </AssetTileFrame>
            </li>
          ))}
        </ul>
      )}
    </AdminPage>
  );
}

// Thumb shows a small image preview for image assets, or a file glyph otherwise.
// unoptimized: the loader points at the R2 public host directly (these are
// admin-only thumbnails — not worth a Next image-optimization round-trip).
function Thumb({ asset }: { asset: Asset }) {
  if (asset.type.startsWith("image/")) {
    return (
      <span className="relative block aspect-square overflow-hidden bg-paper">
        <ImageIcon
          className="absolute inset-0 m-auto h-8 w-8 text-pencil"
          aria-hidden="true"
        />
        <Image
          src={asset.url}
          alt={asset.filename}
          width={240}
          height={240}
          unoptimized
          className="relative h-full w-full object-cover"
        />
      </span>
    );
  }
  return (
    <span className="flex aspect-square items-center justify-center bg-paper">
      <FileText className="h-8 w-8 text-pencil" aria-hidden="true" />
    </span>
  );
}
