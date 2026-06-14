# AGENTS.md — Reglas para Agentes de IA en Neztep

Este archivo aplica a todo `d:\neztep`. El objetivo es que cualquier agente trabaje sobre el estado real del repositorio, no sobre supuestos.

---

## 1. Identidad del proyecto

- **Nombre:** Neztep
- **Tipo:** SaaS web B2B de onboarding institucional para educación superior
- **Etapa:** MVP funcional con backend real en Firebase
- **Tono:** serio, institucional, minimalista, accesible

**Problema que resuelve:**
- Información institucional fragmentada en canales informales
- Onboarding poco estructurado para el estudiante de primer año
- Desorientación en el campus y frente a los servicios disponibles
- Dependencia de canales informales para soporte

**No convertir el producto en:**
- App infantil o mascot-first
- Sistema de rankings o gamificación dominante
- Red social
- Plataforma sobreingenierizada fuera del alcance del MVP

---

## 2. Estado real de implementación

### Sí implementado

- Firebase Authentication (login, register, signOut, session cookie, revocación de token)
- Firebase Admin SDK en todas las API Routes protegidas
- Firestore con subcolecciones multitenancy por `institutionId`
- Middleware de protección de rutas por cookie
- Custom claims (`institutionId`, `role`) verificados server-side
- Dashboard estudiantil completo (4 APIs, 5 secciones, sin mock data en producción)
- Onboarding guiado con progreso real en Firestore
- Centro de recursos desde `institutionalContent` de Firestore
- Chatbot FAQ con keyword matching sobre `faqChatbot` de Firestore
- Puntos de interés del campus desde Firestore
- Eventos institucionales desde Firestore
- Panel admin con KPIs reales
- Timeout de inactividad de 30 minutos
- Seed de base de datos (`pnpm seed`)

### No implementado (fuera del MVP actual)

- Login con Google/Microsoft (botones `disabled`)
- Recuperación de contraseña
- Mapa interactivo con geolocalización real
- IA generativa en el chatbot (solo keyword matching)
- CRUD de contenido desde el panel admin
- Panel superadmin multiinstitucional
- Notificaciones push
- App móvil nativa

---

## 3. Stack obligatorio

| Tecnología | Versión | Notas |
|---|---|---|
| Next.js App Router | 15 | Único framework permitido |
| React | 19 | |
| TypeScript | 5 | Modo estricto siempre activo |
| Tailwind CSS | 4 | No usar versiones anteriores |
| shadcn/ui + Radix UI | — | Primitivos de componentes |
| Firebase Auth SDK | 12 | Solo en cliente |
| Firebase Admin SDK | 14 | Solo en servidor/API Routes |
| Firestore | via Admin SDK | Subcolecciones por institución |
| Vitest | 2 | Tests unitarios |
| Playwright | — | Tests E2E |
| pnpm | — | Gestor de paquetes |

---

## 4. Arquitectura — reglas críticas

### Autenticación y sesión

```
Cliente: signInWithEmailAndPassword → getIdToken
→ POST /api/auth/session { idToken }
→ Servidor: auth.createSessionCookie → cookie __session HttpOnly
→ Servidor devuelve { status, role }
→ Cliente redirige según role (en login-form.tsx, no en middleware ni useAuth)
```

- **TODAS** las API Routes protegidas verifican `__session` con `auth.verifySessionCookie(cookie, true)`.
- Los custom claims (`institutionId`, `role`) se leen **solo del token decodificado**, nunca del cliente.
- Al hacer signOut: `auth.revokeRefreshTokens(uid)` → limpiar cookie → `fbSignOut(auth)`.

### Patrón estándar de API Route protegida

```ts
const sessionCookie = req.cookies.get("__session")?.value;
if (!sessionCookie) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

const decoded = await auth.verifySessionCookie(sessionCookie, true);
const institutionId = decoded.institutionId as string;
if (!institutionId) return NextResponse.json({ error: "Sin institución." }, { status: 401 });
const uid = decoded.uid;
const role = decoded.role as string;

const institutionRef = db.collection("institutions").doc(institutionId);
```

### Modelo de datos — subcolecciones

**Toda** la data institucional cuelga de `institutions/{institutionId}/`. Nunca crear colecciones raíz para datos de estudiantes o contenido institucional.

```
institutions/{institutionId}/
  users/              onboardingSteps/    userProgress/
  institutionalContent/  faqChatbot/     pointsOfInterest/
  events/             supportRequests/   auditLogs/
```

### Restricciones absolutas

- Nunca bypass de `institutionId`.
- Nunca leakage cross-tenant.
- Nunca acceso directo desde UI o hooks a Firestore — todo por la BFF (`src/app/api/`).
- Nunca almacenar secretos en cliente.
- Nunca usar mock data como estado inicial en producción.

---

## 5. Rutas y middleware

### Públicas (no requieren cookie)
`/`, `/login`, `/register`

### Estudiante (requieren `__session`)
`/dashboard`, `/onboarding`, `/resources`, `/campus`, `/chatbot`, `/profile`

### Admin (requieren `__session` + `role === "admin"`)
`/admin`

### `ALWAYS_ALLOWED` en middleware (sin verificación de cookie)
`/_next`, `/favicon.ico`, `/api/auth`, `/api/test`, `/api/institutions`

Las API Routes **se protegen individualmente** — el middleware solo protege páginas.

---

## 6. Organización de carpetas

```
src/
  app/               — páginas (server) y API Routes (BFF)
    (public)/        — landing, login, register
    (app)/           — experiencia del estudiante
    (admin)/         — panel administrativo
    (onboarding-flow)/ — flujo de onboarding
    api/             — endpoints protegidos con Firebase Admin
  components/        — UI compartida entre features
    auth/            — formularios de autenticación
    layout/          — navegación, sidebar, empty state
    ui/              — primitivos del design system
    landing/         — marketing público
    legal/           — diálogos legales
  features/          — módulos por dominio de negocio
    {feature}/
      components/    — componentes client (necesitan "use client")
      hooks/         — estado de UI + orquestación
      services/      — llamadas a la BFF
      types/         — tipos del dominio
      data/          — mock solo para tests o storybook
      index.ts       — re-exports públicos
  hooks/             — hooks cross-feature
  lib/               — Firebase client/admin, utils, validación
  types/             — tipos TypeScript globales
scripts/             — seed.mjs
tests/e2e/           — Playwright
```

---

## 7. Convenciones de código

### Server vs Client

- `page.tsx` es Server Component por defecto (thin wrapper).
- Si necesita estado/efectos: importar `XxxClientPage.tsx` con `"use client"`.

### TypeScript

- `"strict": true` siempre.
- Errors en `catch` como `unknown`, no `any`.
- Tipos de dominio en `features/*/types/`, globales en `src/types/`.
- `interface` para object shapes, `type` para unions.

### UI y estados de carga

- **Nunca** eliminar secciones. Sin datos → `EmptyState`, no ausencia de sección.
- Estado inicial: `null` o `[]`, nunca mock data.
- Skeleton mientras carga, EmptyState cuando está vacío.

### Comentarios

- Solo cuando el **por qué** no es obvio.
- No comentar qué hace el código (los nombres lo dicen).

### Imports

- Alias `@/` para todo import interno.
- No cruzar capas arbitrariamente (ver reglas de capa en CLAUDE.md).

---

## 8. Firestore — índices compuestos requeridos

| Colección | Campo 1 | Campo 2 | Usado en |
|---|---|---|---|
| `events` | `status` ASC | `startDate` ASC | `/api/events` |
| `onboardingSteps` | `status` ASC | `order` ASC | `/api/onboarding` GET |
| `userProgress` | `userId` ASC | `status` ASC | `/api/dashboard` |

Sin estos índices las queries fallan silenciosamente y los componentes muestran empty state.

---

## 9. Archivos protegidos

No modificar sin revisión explícita:

- `src/lib/firebaseAdmin.ts`
- `src/lib/firebaseClient.ts`
- `src/middleware.ts`
- `src/app/globals.css`
- `next.config.ts`, `tsconfig.json`, `package.json`

---

## 10. Tests

### Existentes

```
src/lib/utils.test.ts
src/lib/validation/auth.test.ts
src/components/auth/login-form.test.tsx
src/components/auth/register-form.test.tsx
src/features/campus/tests/campus.test.tsx
src/features/chatbot/tests/nezbot.test.tsx
src/features/dashboard/tests/dashboard.test.tsx
src/features/onboarding/tests/onboarding.test.tsx
src/features/profile/tests/profile.test.tsx
tests/e2e/public.spec.ts
```

### Reglas

- Tests unitarios/componentes: junto al código en `src/**/*.test.{ts,tsx}`.
- E2E: solo en `tests/e2e/`.
- Nueva validación de formulario → cubrir casos válidos e inválidos.
- No mockear Firebase directamente en tests de integración; usar fixtures.

---

## 11. Git y despliegue

- Conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`
- No force push a `main`.
- No commitear `.env.local` ni archivos con credenciales.
- No desplegar sin aprobación explícita.
- Si README.md o AGENTS.md quedan desalineados del código real, corregirlos.

---

## 12. Definición de done

Una tarea está completa solo si:

- Refleja el estado real del código.
- El `institutionId` siempre se lee del token, nunca del cliente.
- No hay leakage cross-tenant.
- Accesibilidad mantenida (labels, focus, estados disabled).
- TypeScript compila sin errores (`npx tsc --noEmit`).
- No introduce mock data en flujos de producción.
- Los estados de carga (skeleton) y vacío (empty state) están cubiertos.
