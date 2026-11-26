"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";

import { ConfirmDelete } from "@/components/admin/confirm-delete";
import {
  AdminPage,
  EmptyState,
  ErrorNote,
  Ledger,
  LedgerCell,
  LedgerRow,
  LoadingLine,
  StatusBadge,
  ledgerLinkCls,
} from "@/components/admin/workbench";
import { PillButton } from "@/components/site/parts/pill-button";
import {
  ApiError,
  UNAUTHORIZED,
  deletePost,
  fetchAdminPosts,
  type AdminPostListItem,
} from "@/lib/admin-posts";

export default function AdminPostsPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<AdminPostListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchAdminPosts();
        if (!cancelled) setPosts(data);
      } catch (err) {
        if (err instanceof ApiError && err.message === UNAUTHORIZED) {
          router.replace("/admin/login");
          return;
        }
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function onDelete(id: string) {
    setDeletingId(id);
    try {
      await deletePost(id);
      setPosts((prev) => prev?.filter((p) => p.id !== id) ?? null);
    } catch (err) {
      if (err instanceof ApiError && err.message === UNAUTHORIZED) {
        router.replace("/admin/login");
        return;
      }
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <AdminPage
      eyebrow="Content"
      title="Posts"
      actions={
        <PillButton href="/admin/posts/new" still size="sm">
          <Plus className="mr-1.5 h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          New post
        </PillButton>
      }
    >
      {error && <ErrorNote>{error}</ErrorNote>}

      {posts === null && !error ? (
        <LoadingLine />
      ) : posts && posts.length === 0 ? (
        <EmptyState title="Nothing here yet">
          Create your first post to get started.
        </EmptyState>
      ) : (
        <Ledger
          caption="Posts"
          columns={[
            { label: "Title" },
            { label: "Status" },
            { label: "Published" },
            { label: "Actions", align: "right", srOnly: true },
          ]}
        >
          {posts?.map((post) => (
            <LedgerRow key={post.id}>
              <LedgerCell>
                <Link href={`/admin/posts/${post.id}`} className={ledgerLinkCls}>
                  {post.title}
                </Link>
                {post.series && (
                  <span className="mt-0.5 block font-mono text-xs text-pencil">
                    {post.series}
                  </span>
                )}
              </LedgerCell>
              <LedgerCell>
                <StatusBadge status={post.status} />
              </LedgerCell>
              <LedgerCell mono>{post.published_at ?? "—"}</LedgerCell>
              <LedgerCell align="right" className="whitespace-nowrap max-lg:whitespace-normal">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <PillButton
                    href={`/admin/posts/${post.id}`}
                    still
                    size="sm"
                    variant="secondary"
                    aria-label={`Edit post ${post.title}`}
                    className="border border-ink/30"
                  >
                    Edit
                  </PillButton>
                  <ConfirmDelete
                    label={`post ${post.title}`}
                    busy={deletingId === post.id}
                    onConfirm={() => onDelete(post.id)}
                  />
                </div>
              </LedgerCell>
            </LedgerRow>
          ))}
        </Ledger>
      )}
    </AdminPage>
  );
}

