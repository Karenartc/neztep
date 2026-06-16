"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AdminResourcesTable } from "./AdminResourcesTable";
import { ResourceForm } from "./ResourceForm";
import type { AdminResource, CreateResourcePayload } from "@/features/admin/types";

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { credentials: "include", ...init });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `Error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export function AdminResourcesClientPage() {
  const [resources, setResources] = useState<AdminResource[] | null>(null);
  const [error, setError] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminResource | null>(null);

  const load = useCallback(async () => {
    setError(false);
    try {
      const data = await fetchJson<{ resources: AdminResource[] }>("/api/admin/resources");
      setResources(data.resources);
    } catch {
      setError(true);
      setResources([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(resource: AdminResource) {
    setEditing(resource);
    setDialogOpen(true);
  }

  function closeDialog() {
    setDialogOpen(false);
    setEditing(null);
  }

  async function handleCreate(payload: CreateResourcePayload) {
    await fetchJson("/api/admin/resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    closeDialog();
    await load();
  }

  async function handleEdit(payload: CreateResourcePayload) {
    if (!editing) return;
    await fetchJson(`/api/admin/resources/${editing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    closeDialog();
    await load();
  }

  async function handleToggleActive(resource: AdminResource) {
    await fetchJson(`/api/admin/resources/${resource.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !resource.isActive }),
    });
    await load();
  }

  const isLoading = resources === null && !error;

  return (
    <main className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">
            Administración de Recursos
          </h1>
          <p className="text-sm text-[#64748B]">
            Gestiona el contenido institucional disponible para estudiantes
          </p>
        </div>
        <Button onClick={openCreate} size="md">
          <Plus aria-hidden="true" className="h-4 w-4" />
          Nuevo recurso
        </Button>
      </div>

      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
        <AdminResourcesTable
          resources={resources ?? []}
          isLoading={isLoading}
          error={error}
          onEdit={openEdit}
          onToggleActive={(r) => { void handleToggleActive(r); }}
        />
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar recurso" : "Nuevo recurso"}
            </DialogTitle>
          </DialogHeader>
          <ResourceForm
            key={editing?.id ?? "new"}
            initial={editing ?? undefined}
            onSubmit={editing ? handleEdit : handleCreate}
            onCancel={closeDialog}
          />
        </DialogContent>
      </Dialog>
    </main>
  );
}
