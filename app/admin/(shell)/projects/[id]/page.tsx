"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { ProjectEditor } from "@/components/admin/project-editor";
import { AdminPage, FORM_WIDTH, ErrorNote, LoadingLine } from "@/components/admin/workbench";
import { PillButton } from "@/components/site/parts/pill-button";
import {
  ApiError,
  UNAUTHORIZED,
  type AdminProject,
  fetchAdminProject,
} from "@/lib/admin-projects";

export default function EditProjectPage(props: { params: Promise<{ id: string }> }) {
  const { id } = use(props.params);
  const router = useRouter();
  const [project, setProject] = useState<AdminProject | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const p = await fetchAdminProject(id);
        if (!cancelled) setProject(p);
      } catch (err) {
        if (err instanceof ApiError && err.message === UNAUTHORIZED) {
          router.replace("/admin/login");
          return;
        }
        if (!cancelled) {
          setError(
            err instanceof ApiError && err.status === 404
              ? "This project no longer exists."
              : err instanceof Error
                ? err.message
                : "Failed to load project",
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
      <AdminPage title="Project" width={FORM_WIDTH}>
        <ErrorNote>{error}</ErrorNote>
        <PillButton href="/admin/projects" still variant="secondary" className="border border-ink/30">
          Back to projects
        </PillButton>
      </AdminPage>
    );
  }

  if (!project) {
    return (
      <div className="px-5 py-10 md:px-8">
        <LoadingLine />
      </div>
    );
  }

  return <ProjectEditor initial={project} />;
}
