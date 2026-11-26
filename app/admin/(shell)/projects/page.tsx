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
  FeaturedBadge,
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
  type AdminProjectListItem,
  deleteProject,
  fetchAdminProjects,
} from "@/lib/admin-projects";

export default function AdminProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<AdminProjectListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchAdminProjects();
        if (!cancelled) setProjects(data);
      } catch (err) {
        if (err instanceof ApiError && err.message === UNAUTHORIZED) {
          router.replace("/admin/login");
          return;
        }
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function onDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteProject(id);
      setProjects((prev) => prev?.filter((p) => p.id !== id) ?? null);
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
      title="Projects"
      actions={
        <PillButton href="/admin/projects/new" still size="sm">
          <Plus className="mr-1.5 h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          New project
        </PillButton>
      }
    >
      {error && <ErrorNote>{error}</ErrorNote>}

      {projects === null && !error ? (
        <LoadingLine />
      ) : projects && projects.length === 0 ? (
        <EmptyState title="Nothing here yet">
          Create your first project to get started.
        </EmptyState>
      ) : (
        <Ledger
          caption="Projects"
          columns={[
            { label: "Title" },
            { label: "Status" },
            { label: "Featured" },
            { label: "Published" },
            { label: "Actions", align: "right", srOnly: true },
          ]}
        >
          {projects?.map((project) => (
            <LedgerRow key={project.id}>
              <LedgerCell>
                <Link href={`/admin/projects/${project.id}`} className={ledgerLinkCls}>
                  {project.title}
                </Link>
                <span className="mt-0.5 block font-mono text-xs text-pencil">
                  {project.slug}
                </span>
              </LedgerCell>
              <LedgerCell>
                <StatusBadge status={project.status} />
              </LedgerCell>
              <LedgerCell mono>
                {project.featured ? <FeaturedBadge /> : "—"}
              </LedgerCell>
              <LedgerCell mono>{project.published_at ?? "—"}</LedgerCell>
              <LedgerCell align="right" className="whitespace-nowrap max-lg:whitespace-normal">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <PillButton
                    href={`/admin/projects/${project.id}`}
                    still
                    size="sm"
                    variant="secondary"
                    aria-label={`Edit project ${project.title}`}
                    className="border border-ink/30"
                  >
                    Edit
                  </PillButton>
                  <ConfirmDelete
                    label={`project ${project.title}`}
                    busy={deletingId === project.id}
                    onConfirm={() => onDelete(project.id)}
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

