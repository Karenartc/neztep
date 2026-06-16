"use client";

import { useState } from "react";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import type { AdminEvent, AdminEventStatus, CreateEventPayload } from "@/features/admin/types";

interface EventFormProps {
  initial?: AdminEvent;
  onSubmit: (payload: CreateEventPayload) => Promise<void>;
  onCancel: () => void;
}

interface FormErrors {
  title?: string;
  location?: string;
  startDate?: string;
}

function toInputDate(isoString: string | null): string {
  if (!isoString) return "";
  return isoString.slice(0, 10);
}

const STATUS_OPTIONS = [
  { value: "published", label: "Publicado" },
  { value: "draft", label: "Borrador" },
];

export function EventForm({ initial, onSubmit, onCancel }: EventFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [startDate, setStartDate] = useState(toInputDate(initial?.startDate ?? null));
  const [endDate, setEndDate] = useState(toInputDate(initial?.endDate ?? null));
  const [status, setStatus] = useState<AdminEventStatus>(initial?.status ?? "published");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  function validate(): boolean {
    const next: FormErrors = {};
    if (!title.trim()) next.title = "El título es obligatorio.";
    if (!location.trim()) next.location = "La ubicación es obligatoria.";
    if (!startDate) next.startDate = "La fecha es obligatoria.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setServerError(null);
    try {
      const payload: CreateEventPayload = {
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        startDate,
        status,
      };
      if (endDate.trim()) payload.endDate = endDate;
      await onSubmit(payload);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Error al guardar.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={(e) => { void handleSubmit(e); }} className="space-y-4">
      <FormField id="event-title" label="Título" error={errors.title}>
        <Input
          id="event-title"
          value={title}
          onChange={(e) => { setTitle(e.target.value); }}
          placeholder="Ej: Feria de Bienestar Estudiantil"
          disabled={submitting}
        />
      </FormField>

      <FormField id="event-description" label="Descripción">
        <textarea
          id="event-description"
          value={description}
          onChange={(e) => { setDescription(e.target.value); }}
          placeholder="Descripción breve del evento"
          rows={3}
          disabled={submitting}
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
        />
      </FormField>

      <FormField id="event-location" label="Ubicación" error={errors.location}>
        <Input
          id="event-location"
          value={location}
          onChange={(e) => { setLocation(e.target.value); }}
          placeholder="Ej: Sala de eventos, Campus Central"
          disabled={submitting}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-4">
        <FormField id="event-start-date" label="Fecha de inicio" error={errors.startDate}>
          <Input
            id="event-start-date"
            type="date"
            value={startDate}
            onChange={(e) => { setStartDate(e.target.value); }}
            disabled={submitting}
          />
        </FormField>

        <FormField id="event-end-date" label="Fecha de término (opcional)">
          <Input
            id="event-end-date"
            type="date"
            value={endDate}
            onChange={(e) => { setEndDate(e.target.value); }}
            disabled={submitting}
          />
        </FormField>
      </div>

      <FormField id="event-status" label="Estado">
        <Select
          id="event-status"
          value={status}
          onChange={(e) => { setStatus(e.target.value as AdminEventStatus); }}
          disabled={submitting}
          options={STATUS_OPTIONS}
        />
      </FormField>

      {serverError && (
        <p className="text-sm text-error" role="alert">{serverError}</p>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancelar
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Guardando..." : initial ? "Guardar cambios" : "Crear evento"}
        </Button>
      </div>
    </form>
  );
}
