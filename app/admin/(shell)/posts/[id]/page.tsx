"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { PostEditor } from "@/components/admin/post-editor";
import { AdminPage, FORM_WIDTH, ErrorNote, LoadingLine } from "@/components/admin/workbench";
import { PillButton } from "@/components/site/parts/pill-button";
import {
  ApiError,
  UNAUTHORIZED,
  fetchAdminPost,
  type AdminPost,
} from "@/lib/admin-posts";

export default function EditPostPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(props.params);
  const router = useRouter();
  const [post, setPost] = useState<AdminPost | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const p = await fetchAdminPost(id);
        if (!cancelled) setPost(p);
      } catch (err) {
        if (err instanceof ApiError && err.message === UNAUTHORIZED) {
          router.replace("/admin/login");
          return;
        }
        if (!cancelled) {
          setError(
            err instanceof ApiError && err.status === 404
              ? "This post no longer exists."
              : err instanceof Error
                ? err.message
                : "Failed to load post",
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, router]);

  if (error) {
    return (
      <AdminPage title="Post" width={FORM_WIDTH}>
        <ErrorNote>{error}</ErrorNote>
        <PillButton href="/admin/posts" still variant="secondary" className="border border-ink/30">
          Back to posts
        </PillButton>
      </AdminPage>
    );
  }

  if (!post) {
    return (
      <div className="px-5 py-10 md:px-8">
        <LoadingLine />
      </div>
    );
  }

  return <PostEditor initial={post} />;
}
