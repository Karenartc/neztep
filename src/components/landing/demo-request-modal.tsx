"use client";

import { useState, useId } from "react";
import { Building2, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface DemoFormData {
  nombre: string;
  cargo: string;
  institucion: string;
  correo: string;
  telefono: string;
  mensaje: string;
}

interface DemoFormErrors {
  nombre?: string;
  cargo?: string;
  institucion?: string;
  correo?: string;
}

type SubmitStatus = "idle" | "sending" | "success" | "error";

const INITIAL_FORM: DemoFormData = {
  nombre: "",
  cargo: "",
  institucion: "",
  correo: "",
  telefono: "",
  mensaje: "",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(data: DemoFormData): DemoFormErrors {
  const errors: DemoFormErrors = {};
  if (!data.nombre.trim()) errors.nombre = "El nombre es obligatorio.";
  if (!data.cargo.trim()) errors.cargo = "El cargo es obligatorio.";
  if (!data.institucion.trim()) errors.institucion = "La institución es obligatoria.";
  if (!data.correo.trim()) {
    errors.correo = "El correo es obligatorio.";
  } else if (!EMAIL_RE.test(data.correo)) {
    errors.correo = "Ingresa un correo válido.";
  }
  return errors;
}

export function DemoRequestModal() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<DemoFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<DemoFormErrors>({});
  const [status, setStatus] = useState<SubmitStatus>("idle");

  const baseId = useId();
  const fieldId = (name: string) => `${baseId}-${name}`;

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof DemoFormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  function handleOpenChange(next: boolean) {
    if (!next) {
      setForm(INITIAL_FORM);
      setErrors({});
      setStatus("idle");
    }
    setOpen(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fieldErrors = validate(form);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("server_error");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  const isSending = status === "sending";

  return (
    <>
      <Button size="lg" onClick={() => setOpen(true)}>
        <Building2 aria-hidden="true" className="h-[18px] w-[18px]" />
        Solicitar demo institucional
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Solicita una demostración de Neztep</DialogTitle>
            <DialogDescription>
              Déjanos tus datos y coordinaremos una reunión para mostrar cómo
              Neztep puede apoyar el proceso de onboarding de estudiantes en tu
              institución.
            </DialogDescription>
          </DialogHeader>

          {status === "success" ? (
            <div className="py-8 text-center" role="status">
              <CheckCircle2
                aria-hidden="true"
                className="mx-auto mb-4 h-12 w-12 text-primary"
              />
              <p className="mb-1 text-base font-semibold text-text-primary">
                Solicitud enviada correctamente.
              </p>
              <p className="text-sm text-text-secondary">
                Nos pondremos en contacto contigo para coordinar una
                demostración de Neztep.
              </p>
            </div>
          ) : (
            <form className="mt-4 space-y-4" noValidate onSubmit={handleSubmit}>
              <FormField
                id={fieldId("nombre")}
                label="Nombre *"
                error={errors.nombre}
              >
                <Input
                  id={fieldId("nombre")}
                  name="nombre"
                  placeholder="Nombre y apellido"
                  value={form.nombre}
                  onChange={handleChange}
                  error={!!errors.nombre}
                  disabled={isSending}
                  aria-describedby={
                    errors.nombre ? `${fieldId("nombre")}-error` : undefined
                  }
                />
              </FormField>

              <FormField
                id={fieldId("cargo")}
                label="Cargo *"
                error={errors.cargo}
              >
                <Input
                  id={fieldId("cargo")}
                  name="cargo"
                  placeholder="Director de carrera, coordinador, docente, etc."
                  value={form.cargo}
                  onChange={handleChange}
                  error={!!errors.cargo}
                  disabled={isSending}
                  aria-describedby={
                    errors.cargo ? `${fieldId("cargo")}-error` : undefined
                  }
                />
              </FormField>

              <FormField
                id={fieldId("institucion")}
                label="Institución *"
                error={errors.institucion}
              >
                <Input
                  id={fieldId("institucion")}
                  name="institucion"
                  placeholder="Nombre de la institución"
                  value={form.institucion}
                  onChange={handleChange}
                  error={!!errors.institucion}
                  disabled={isSending}
                  aria-describedby={
                    errors.institucion
                      ? `${fieldId("institucion")}-error`
                      : undefined
                  }
                />
              </FormField>

              <FormField
                id={fieldId("correo")}
                label="Correo institucional *"
                error={errors.correo}
              >
                <Input
                  id={fieldId("correo")}
                  name="correo"
                  type="email"
                  placeholder="nombre@institucion.cl"
                  value={form.correo}
                  onChange={handleChange}
                  error={!!errors.correo}
                  disabled={isSending}
                  aria-describedby={
                    errors.correo ? `${fieldId("correo")}-error` : undefined
                  }
                />
              </FormField>

              <FormField id={fieldId("telefono")} label="Teléfono">
                <Input
                  id={fieldId("telefono")}
                  name="telefono"
                  type="tel"
                  placeholder="+56 9 1234 5678"
                  value={form.telefono}
                  onChange={handleChange}
                  disabled={isSending}
                />
              </FormField>

              <FormField id={fieldId("mensaje")} label="Mensaje">
                <Textarea
                  id={fieldId("mensaje")}
                  name="mensaje"
                  placeholder="Cuéntanos brevemente qué te interesa conocer de Neztep."
                  value={form.mensaje}
                  onChange={handleChange}
                  rows={4}
                  disabled={isSending}
                />
              </FormField>

              {status === "error" && (
                <p className="text-sm text-error" role="alert">
                  No fue posible enviar la solicitud.
                  <br />
                  Por favor intenta nuevamente.
                </p>
              )}

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={isSending}>
                  {isSending ? (
                    <>
                      <Loader2
                        aria-hidden="true"
                        className="mr-2 h-4 w-4 animate-spin"
                      />
                      Enviando solicitud...
                    </>
                  ) : (
                    "Enviar solicitud"
                  )}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
