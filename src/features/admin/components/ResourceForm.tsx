"use client";

import { useState } from "react";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { ADMIN_RESOURCE_CATEGORIES } from "@/features/admin/types";
import type { AdminResource, AdminResourceCategory, CreateResourcePayload } from "@/features/admin/types";

interface ResourceFormProps {
  initial?: AdminResource;
  onSubmit: (payload: CreateResourcePayload) => Promise<void>;
  onCancel: () => void;
}

interface FormErrors {
  title?: string;
  description?: string;
  slug?: string;
  category?: string;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function ResourceForm({ initial, onSubmit, onCancel }: ResourceFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [category, setCategory] = useState<AdminResourceCategory>(
    initial?.category ?? "digital",
  );
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [url, setUrl] = useState(initial?.url ?? "");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const isEditing = !!initial;

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!isEditing) {
      setSlug(slugify(value));
    }
  }

  function validate(): boolean {
    const next: FormErrors = {};
    if (!title.trim()) next.title = "El título es obligatorio.";
    if (!description.trim()) next.description = "La descripción es obligatoria.";
    if (!isEditing && !slug.trim()) next.slug = "El slug es obligatorio.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setServerError(null);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        category,
        slug: slug.trim(),
        isActive,
        url: url.trim(),
      });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Error al guardar.");
    } finally {
      setSubmitting(false);
    }
  }

  const categoryOptions = ADMIN_RESOURCE_CATEGORIES.map((c) => ({
    value: c,
    label: c.charAt(0).toUpperCase() + c.slice(1),
  }));

  const statusOptions = [
    { value: "true", label: "Activo" },
    { value: "false", label: "Inactivo" },
  ];

  return (
    <form onSubmit={(e) => { void handleSubmit(e); }} className="space-y-4">
      <FormField id="resource-title" label="Título" error={errors.title}>
        <Input
          id="resource-title"
          value={title}
          onChange={(e) => { handleTitleChange(e.target.value); }}
          placeholder="Ej: Calendario Académico 2026"
          disabled={submitting}
        />
      </FormField>

      <FormField id="resource-description" label="Descripción" error={errors.description}>
        <textarea
          id="resource-description"
          value={description}
          onChange={(e) => { setDescription(e.target.value); }}
          placeholder="Descripción breve del recurso"
          rows={3}
          disabled={submitting}
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
        />
      </FormField>

      {!isEditing && (
        <FormField
          id="resource-slug"
          label="Slug"
          error={errors.slug}
          helperText="Identificador único en URL. Solo letras, números y guiones."
        >
          <Input
            id="resource-slug"
            value={slug}
            onChange={(e) => { setSlug(e.target.value); }}
            placeholder="calendario-academico-2026"
            disabled={submitting}
          />
        </FormField>
      )}

      <FormField id="resource-category" label="Categoría">
        <Select
          id="resource-category"
          value={category}
          onChange={(e) => { setCategory(e.target.value as AdminResourceCategory); }}
          disabled={submitting}
          options={categoryOptions}
        />
      </FormField>

      <FormField id="resource-status" label="Estado">
        <Select
          id="resource-status"
          value={String(isActive)}
          onChange={(e) => { setIsActive(e.target.value === "true"); }}
          disabled={submitting}
          options={statusOptions}
        />
      </FormField>

      <FormField id="resource-url" label="URL (opcional)">
        <Input
          id="resource-url"
          value={url}
          onChange={(e) => { setUrl(e.target.value); }}
          placeholder="https://..."
          disabled={submitting}
          type="url"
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
          {submitting ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear recurso"}
        </Button>
      </div>
    </form>
  );
}
