# Neztep — Contexto para Claude Code

## Qué es este proyecto

Plataforma SaaS B2B de onboarding universitario. Next.js 15 + Firebase.
Proyecto de título de Ingeniería en Informática — MVP funcional con backend real.

## Stack

- Next.js 15 App Router + TypeScript 5 estricto
- Firebase Auth SDK 12 (cliente) + Firebase Admin SDK 14 (servidor)
- Firestore con subcolecciones por institución
- Tailwind CSS 4 + shadcn/ui + Radix UI
- Vitest 2 (unit/component) + Playwright (e2e)
- Despliegue: Vercel + Firebase

---

## Arquitectura crítica — leer antes de tocar cualquier cosa

### Autenticación (flujo completo)

```
1. Cliente: signInWithEmailAndPassword(auth, email, password)  ← Firebase Auth
2. Cliente: getIdToken()                                        ← ID token de corta duración
3. Cliente: POST /api/auth/session  { idToken }                ← crea session cookie
4. Servidor: auth.createSessionCookie(idToken, { expiresIn })  ← cookie de 5 días
5. Servidor: devuelve { status: "ok", role }                   ← rol leído de custom claims
6. Cliente: router.push("/admin") o router.push("/dashboard")  ← según role
```

- **TODAS** las API Routes protegidas verifican `__session` con `auth.verifySessionCookie(cookie, true)`.
- El segundo argumento `true` verifica también que los refresh tokens no estén revocados.
- Al hacer signOut: `auth.revokeRefreshTokens(uid)` + limpiar cookie + `fbSignOut(auth)`.
- Timeout de inactividad: 30 minutos sin interacción del DOM → signOut automático (en `useAuth`).

### Custom claims — regla de oro

Los custom claims del token llevan `institutionId` y `role`. **Nunca** leer estos valores del body, query params o headers de la petición. Solo del token decodificado:

```ts
const decoded = await auth.verifySessionCookie(sessionCookie, true);
const institutionId = decoded.institutionId as string;
const uid = decoded.uid;
const role = decoded.role as string;
```

### Modelo de datos — subcolecciones

**Todo** cuelga de `institutions/{institutionId}/`:

```
institutions/{institutionId}/
  users/{uid}                   — perfil (fullName, career, campus, role, firstLogin)
  onboardingSteps/{stepId}      — pasos (title, category, isRequired, order, status)
  userProgress/{progressId}     — avance (userId, stepId, status, completedAt)
  institutionalContent/{id}     — recursos (title, category, contentType, url, isActive)
  faqChatbot/{faqId}            — preguntas (question, answer, keywords, isActive)
  pointsOfInterest/{pointId}    — campus (name, category, building, floor, isActive)
  events/{eventId}              — eventos (title, startDate, status, location)
  supportRequests/{requestId}   — soporte
  auditLogs/{logId}             — auditoría
```

**Nunca** crear colecciones raíz para datos institucionales.
**Siempre** filtrar por `institutionId` de los custom claims, nunca del cliente.

### Patrón estándar de API Route protegida

Toda API Route protegida debe seguir exactamente este patrón:

```ts
export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const institutionId = decoded.institutionId as string;
    if (!institutionId) return NextResponse.json({ error: "Sin institución." }, { status: 401 });
    const uid = decoded.uid;
    const role = decoded.role as string;

    const institutionRef = db.collection("institutions").doc(institutionId);

    // ... lógica de negocio
  } catch (error) {
    console.error("[nombre-ruta GET]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
```

### Rutas y middleware

- **Públicas** (sin cookie): `/`, `/login`, `/register`
- **Estudiante** (cookie requerida): `/dashboard`, `/onboarding`, `/resources`, `/campus`, `/chatbot`, `/profile`
- **Admin** (cookie + role): `/admin`
- `src/middleware.ts` redirige a `/login` si no hay cookie en rutas protegidas.
- Las API Routes se protegen **individualmente** — el middleware no protege la API.
- `ALWAYS_ALLOWED` en middleware: `/_next`, `/favicon.ico`, `/api/auth`, `/api/test`, `/api/institutions`

### Redirección por rol

Ocurre en `src/components/auth/login-form.tsx` usando el `role` devuelto por `POST /api/auth/session`. **No** ocurre en `useAuth` ni en el middleware. Un admin llega directamente a `/admin` sin pasar por `/dashboard`.

---

## Módulos implementados y estado actual

| Módulo | Estado | Notas |
|---|---|---|
| Autenticación (login/register/session/signOut) | COMPLETO | Cookie HttpOnly, revocación de token, timeout 30 min |
| Onboarding guiado por pasos | COMPLETO | Firestore real, progreso tracking |
| Dashboard estudiantil | COMPLETO | 4 APIs en paralelo, 5 secciones, sin mock data |
| Centro de recursos institucionales | COMPLETO | Lee `institutionalContent` de Firestore |
| Chatbot FAQ (NezBot) | COMPLETO | Keyword matching contra `faqChatbot` de Firestore |
| Mapa de campus | PARCIAL | POIs reales de Firestore, sin mapa interactivo con geolocalización |
| Perfil de usuario | PARCIAL | Lee datos reales del usuario, algunas tabs con datos limitados |
| Panel administrativo | PARCIAL | KPIs reales de Firestore, tabla de usuarios recientes usa mock parcial |
| Eventos institucionales | COMPLETO | API `/api/events` contra subcolección `events` |

---

## Firestore — índices compuestos requeridos

Estos índices deben existir en Firestore Console o en `firestore.indexes.json`. Sin ellos las queries fallan silenciosamente.

| Colección | Campo 1 | Campo 2 | Usado en |
|---|---|---|---|
| `events` | `status` ASC | `startDate` ASC | `/api/events` |
| `onboardingSteps` | `status` ASC | `order` ASC | `/api/onboarding` GET |
| `userProgress` | `userId` ASC | `status` ASC | `/api/dashboard` (count completados) |

---

## Convenciones del proyecto

### Server vs Client Components

- `page.tsx` es **Server Component** por defecto (thin wrapper).
- Si necesita estado o efectos, importa un `XxxClientPage.tsx` con `"use client"`.
- Patrón: `app/(app)/dashboard/page.tsx` → importa `features/dashboard/components/DashboardClientPage.tsx`

### Organización de features

```
src/features/{feature}/
  components/     — componentes del dominio (client components)
  hooks/          — estado de UI + orquestación de fetch
  services/       — contratos con la BFF (fetch calls)
  types/          — tipos TypeScript del dominio
  data/           — datos mock SOLO para storybook o tests (no usar en producción)
  index.ts        — re-exports públicos
```

### TypeScript

- `"strict": true` siempre activo.
- Errores en `catch` tipados como `unknown`, no `any`.
- Usar `any` solo cuando sea absolutamente necesario; documentar el motivo.
- Tipos de dominio en `features/*/types/`, tipos globales en `src/types/`.

### UI y empty states

- **Nunca** eliminar secciones de UI. Sin datos → `EmptyState`, no ausencia de sección.
- Skeleton durante `isLoading`, EmptyState cuando la respuesta está vacía.
- Skeleton con `import { Skeleton } from "@/components/ui/skeleton"`.

### Mock data

- Los archivos `*/data/*-mock.ts` existen para desarrollo / tests.
- **Nunca** usarlos como estado inicial de un `useState` en producción.
- Estado inicial: `null`, `[]`, o el tipo vacío correspondiente.

---

## Comandos útiles

```bash
pnpm dev          # servidor local (http://localhost:3000)
pnpm build        # build de producción
pnpm test         # tests unitarios con Vitest
pnpm test:e2e     # tests E2E con Playwright
pnpm test:all     # unitarios + E2E
pnpm seed         # poblar Firestore con datos de prueba (inst-demo-001)
```

---

## Variables de entorno (.env.local)

```env
# Firebase Cliente (NEXT_PUBLIC_ — expuestas al navegador)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase Admin (solo servidor — nunca exponer al cliente)
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

---

## Lo que NO está implementado (fuera del MVP actual)

- Login con Google o Microsoft (botones presentes pero `disabled`)
- Recuperación de contraseña (`href="#"` en login)
- IA generativa real en el chatbot (solo keyword matching contra FAQs)
- Mapa interactivo con geolocalización
- Integración con LMS o sistemas académicos externos
- Analítica predictiva
- App móvil nativa
- Notificaciones push
- Panel superadmin multiinstitucional completo
- CRUD de contenido desde el panel admin
- Script `set-admin-claims.mjs` para promover usuarios a admin

---

## Archivos que nunca deben modificarse sin revisión

- `src/lib/firebaseAdmin.ts` — inicialización del Admin SDK
- `src/lib/firebaseClient.ts` — inicialización del SDK cliente
- `src/middleware.ts` — control de acceso a rutas
- `src/app/globals.css` — variables de diseño del sistema
