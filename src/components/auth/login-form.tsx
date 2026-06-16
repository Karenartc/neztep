"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mail } from "lucide-react";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { validateEmail, validateLoginPassword } from "@/lib/validation/auth";

// Importaciones de Firebase
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebaseClient";
import { authClient } from "@/features/auth/services/auth-client";

interface LoginDraft {
  email: string;
  password: string;
}

interface LoginTouched {
  email: boolean;
  password: boolean;
}

const INITIAL_DRAFT: LoginDraft = { email: "", password: "" };
const INITIAL_TOUCHED: LoginTouched = { email: false, password: false };
const ALL_TOUCHED: LoginTouched = { email: true, password: true };

export function LoginForm() {
  const router = useRouter();
  const [draft, setDraft] = useState<LoginDraft>(INITIAL_DRAFT);
  const [touched, setTouched] = useState<LoginTouched>(INITIAL_TOUCHED);
  
  // Nuevos estados para manejar la carga y los errores
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const emailError = touched.email ? validateEmail(draft.email) : undefined;
  const passwordError = touched.password ? validateLoginPassword(draft.password) : undefined;

  const isValid = !validateEmail(draft.email) && !validateLoginPassword(draft.password);

  function touch(field: keyof LoginTouched) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(ALL_TOUCHED);
    if (!isValid) return;

    setIsLoading(true);
    setServerError(null);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, draft.email, draft.password);

      // Crear cookie de sesión segura en el servidor
      const idToken = await userCredential.user.getIdToken();
      const sessionResult = await authClient.createSession(idToken);
      if (!sessionResult.ok) {
        setServerError("Error al iniciar sesión. Intenta nuevamente.");
        return;
      }

      const role = sessionResult.role;
      if (role === "admin" || role === "superadmin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    } catch (error: unknown) {
      if (
        error instanceof Error &&
        'code' in error &&
        (
          (error as { code: string }).code === 'auth/invalid-credential' ||
          (error as { code: string }).code === 'auth/user-not-found' ||
          (error as { code: string }).code === 'auth/wrong-password'
        )
      ) {
        setServerError("El correo o la contraseña son incorrectos.");
      } else {
        setServerError("Ocurrió un error al conectar. Intenta nuevamente.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <FormField error={emailError} id="loginEmail" label="Correo institucional">
        <div className="relative">
          <Input
            className="pe-9"
            error={Boolean(emailError)}
            id="loginEmail"
            onBlur={() => touch("email")}
            onChange={(e) => setDraft((prev) => ({ ...prev, email: e.target.value }))}
            placeholder="tucorreo@institucion.cl"
            type="email"
            value={draft.email}
          />
          <Mail
            aria-hidden="true"
            className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
        </div>
      </FormField>
      <FormField error={passwordError} id="loginPassword" label="Contraseña">
        <PasswordInput
          error={Boolean(passwordError)}
          id="loginPassword"
          onBlur={() => touch("password")}
          onChange={(e) => setDraft((prev) => ({ ...prev, password: e.target.value }))}
          placeholder="Ingresa tu contraseña"
          value={draft.password}
        />
      </FormField>
      {/* Mensaje de error del servidor */}
      {serverError && (
        <p className="text-sm font-medium text-destructive">{serverError}</p>
      )}

      <Button className="w-full" type="submit" disabled={isLoading || !isValid}>
        {isLoading ? "Iniciando sesión..." : "Iniciar sesión"}
      </Button>
      <p className="text-center text-sm text-text-secondary">
        ¿No tienes cuenta?{" "}
        <Link className="font-semibold text-primary hover:underline" href="/register">
          Regístrate
        </Link>
      </p>
    </form>
  );
}