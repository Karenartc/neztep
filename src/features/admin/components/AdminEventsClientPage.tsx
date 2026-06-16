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
import { AdminEventsTable } from "./AdminEventsTable";
import { EventForm } from "./EventForm";
import type { AdminEvent, CreateEventPayload } from "@/features/admin/types";

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { credentials: "include", ...init });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `Error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export function AdminEventsClientPage() {
  const [events, setEvents] = useState<AdminEvent[] | null>(null);
  const [error, setError] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminEvent | null>(null);

  const load = useCallback(async () => {
    setError(false);
    try {
      const data = await fetchJson<{ events: AdminEvent[] }>("/api/admin/events");
      setEvents(data.events);
    } catch {
      setError(true);
      setEvents([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(event: AdminEvent) {
    setEditing(event);
    setDialogOpen(true);
  }

  function closeDialog() {
    setDialogOpen(false);
    setEditing(null);
  }

  async function handleCreate(payload: CreateEventPayload) {
    await fetchJson("/api/admin/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    closeDialog();
    await load();
  }

  async function handleEdit(payload: CreateEventPayload) {
    if (!editing) return;
    await fetchJson(`/api/admin/events/${editing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    closeDialog();
    await load();
  }

  async function handleToggleActive(event: AdminEvent) {
    await fetchJson(`/api/admin/events/${event.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !event.isActive }),
    });
    await load();
  }

  const isLoading = events === null && !error;

  return (
    <main className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">
            Administración de Eventos
          </h1>
          <p className="text-sm text-[#64748B]">
            Gestiona los eventos institucionales disponibles para estudiantes
          </p>
        </div>
        <Button onClick={openCreate} size="md">
          <Plus aria-hidden="true" className="h-4 w-4" />
          Nuevo evento
        </Button>
      </div>

      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
        <AdminEventsTable
          events={events ?? []}
          isLoading={isLoading}
          error={error}
          onEdit={openEdit}
          onToggleActive={(ev) => { void handleToggleActive(ev); }}
        />
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar evento" : "Nuevo evento"}
            </DialogTitle>
          </DialogHeader>
          <EventForm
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
