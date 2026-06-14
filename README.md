# Neztep

> Plataforma SaaS de onboarding universitario para instituciones de educación superior.

## Descripción

Neztep es una plataforma B2B diseñada para que las instituciones de educación superior acompañen a sus estudiantes de primer año desde el día uno. Centraliza el proceso de integración con onboarding guiado por pasos, acceso a recursos institucionales, un chatbot FAQ, orientación dentro del campus y un panel administrativo para los equipos de gestión. Resuelve la desorientación que experimenta el estudiante nuevo cuando la información institucional está fragmentada en múltiples canales informales.

## Stack tecnológico

| Tecnología | Uso | Versión |
|---|---|---|
| Next.js | Framework full-stack, App Router | 15.5 |
| React | UI | 19 |
| TypeScript | Tipado estático estricto | 5.7 |
| Firebase Auth | Autenticación de usuarios (cliente) | SDK 12 |
| Firestore | Base de datos documental multitenancy | SDK 12 |
| Firebase Admin SDK | Verificación de sesión y escritura server-side | 14 |
| Tailwind CSS | Estilos | 4 |
| shadcn/ui + Radix UI | Componentes accesibles primitivos | — |
| Vitest | Tests unitarios y de componentes | 2 |
| Playwright | Tests E2E | 1.44 |

## Arquitectura

Monolito modular SaaS con arquitectura multitenancy por subcolecciones de Firestore. Todo el backend corre en API Routes de Next.js con Firebase Admin SDK; no hay servidor separado.

**Capas:**
- **Presentación** — `src/app/` (page.tsx server components) + `src/features/*/components/` (client components con `"use client"`)
- **Aplicación** — `src/features/*/hooks/` (estado de UI y orquestación) + `src/features/*/services/` (contratos con la BFF)
- **Dominio** — `src/features/*/types/` (tipos de negocio) + `src/lib/validation/` (validación de entradas)
- **Persistencia** — `src/app/api/` (BFF, API Routes) → Firestore vía Firebase Admin SDK

La cookie `__session` es HttpOnly, SameSite=lax y se genera con `auth.createSessionCookie()`. Cada API Route protegida la verifica con `auth.verifySessionCookie(cookie, true)` antes de ejecutar cualquier consulta a Firestore.

## Modelo de datos

Todo el dato institucional cuelga de un único documento raíz por institución. No existen colecciones raíz para datos de estudiantes o contenido.

```
institutions/{institutionId}/
  users/{uid}                    — perfil del estudiante (fullName, career, campus, role)
  onboardingSteps/{stepId}       — pasos del proceso de integración
  userProgress/{progressId}      — avance del estudiante por paso
  institutionalContent/{id}      — recursos (documentos, enlaces, guías)
  faqChatbot/{faqId}             — base de conocimiento del chatbot
  pointsOfInterest/{pointId}     — puntos del campus (edificios, servicios)
  events/{eventId}               — eventos institucionales
  supportRequests/{requestId}    — solicitudes de soporte escaladas
  auditLogs/{logId}              — trazabilidad de acciones administrativas
```

## Roles

| Rol | Acceso |
|---|---|
| `student` | `/dashboard`, `/onboarding`, `/resources`, `/campus`, `/chatbot`, `/profile` |
| `admin` | `/admin` — estadísticas, usuarios, contenido de la institución |
| `superadmin` | Gestión multiinstitucional (proyección futura) |

Los roles se almacenan como custom claims de Firebase Auth y se leen server-side desde el token. Nunca se leen desde el body de la petición.

## Módulos del MVP

| Módulo | Descripción |
|---|---|
| Autenticación y sesión segura | Login/registro con Firebase Auth, session cookie HttpOnly, signOut con revocación de token, timeout de inactividad 30 min |
| Onboarding guiado por pasos | Flujo de integración con pasos definidos por la institución y seguimiento de progreso real en Firestore |
| Dashboard estudiantil | Vista centralizada con progreso, tareas pendientes, eventos próximos, puntos de campus y accesos directos |
| Centro de recursos institucionales | Listado de documentos, guías y enlaces institucionales filtrados por tenant |
| Chatbot FAQ | Respuestas automáticas por coincidencia de palabras clave sobre la base de conocimiento institucional |
| Mapa de campus | Visualización de puntos de interés categorizados por tipo (académico, servicios, bienestar, etc.) |
| Perfil de usuario | Información del estudiante, progreso y actividad reciente |
| Panel administrativo básico | KPIs en tiempo real (usuarios, progreso, FAQs), tabla de usuarios recientes |

## Instalación y configuración local

### Requisitos

- Node.js 18 o superior
- pnpm
- Proyecto Firebase con Firestore y Authentication habilitados

### Variables de entorno

Crear `.env.local` en la raíz del proyecto:

```env
# Firebase Cliente
# Obtener en: Firebase Console → Configuración del proyecto → Tus apps → App web → Config
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase Admin SDK
# Obtener en: Firebase Console → Configuración del proyecto → Cuentas de servicio → Generar clave privada
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

> **Nota:** `FIREBASE_PRIVATE_KEY` debe incluir los saltos de línea como `\n` literales dentro de comillas dobles.

### Pasos

```bash
# 1. Clonar el repositorio
git clone <url> && cd neztep

# 2. Instalar dependencias
pnpm install

# 3. Crear .env.local con las variables anteriores

# 4. Poblar Firestore con datos de prueba
pnpm seed

# 5. Iniciar servidor de desarrollo
pnpm dev
```

### Seed de base de datos

`pnpm seed` crea la siguiente estructura bajo la institución de prueba `inst-demo-001`:

| Recurso | Cantidad |
|---|---|
| Institución | 1 (Universidad Demo) |
| Sedes (campuses) | 2 |
| Carreras | 4 |
| Onboarding steps | 5 |
| Contenidos institucionales | 5 |
| FAQs del chatbot | 8 |
| Puntos de interés del campus | 5 |
| Eventos próximos | 3 |

### Crear usuario admin manualmente

1. Registrarse normalmente en `/register` usando `inst-demo-001` como institución.
2. En Firestore Console, abrir `institutions/inst-demo-001/users/{uid}` y cambiar el campo `role` de `"student"` a `"admin"`.
3. Ejecutar el script de custom claims para actualizar el token del usuario:
   ```bash
   node scripts/set-admin-claims.mjs <uid>
   ```
   > Si el script no existe aún, actualizar los claims directamente desde Firebase Admin Console o crear el script siguiendo el patrón de `scripts/seed.mjs`.
4. El usuario debe cerrar sesión y volver a iniciarla para que el nuevo token con `role: "admin"` sea emitido.

## Scripts disponibles

| Script | Descripción |
|---|---|
| `pnpm dev` | Servidor de desarrollo Next.js |
| `pnpm build` | Build de producción |
| `pnpm lint` | ESLint sobre todo el proyecto |
| `pnpm test` | Tests unitarios y de componentes con Vitest |
| `pnpm test:e2e` | Tests end-to-end con Playwright |
| `pnpm test:all` | Unitarios + E2E |
| `pnpm seed` | Poblar Firestore con datos de prueba |

## Seguridad

- Cookie `__session` HttpOnly, SameSite=lax — no accesible desde JavaScript cliente.
- Firebase Admin verifica la session cookie en cada API Route protegida (`verifySessionCookie(cookie, true)`).
- El segundo argumento `true` en `verifySessionCookie` valida también que los refresh tokens no hayan sido revocados.
- Custom claims (`institutionId`, `role`) verificados server-side en cada request — nunca se leen del body o query params.
- Al hacer signOut se llama a `auth.revokeRefreshTokens(uid)` para invalidar el token en Firebase.
- Timeout de inactividad de 30 minutos en cliente — cierra sesión automáticamente si el usuario no interactúa.
- Separación total de datos por institución mediante subcolecciones; imposible acceder a datos de otra institución con un token válido de otra.
- Firestore Security Rules deben bloquear acceso directo desde cliente (todo el acceso debe pasar por la BFF).

## Estructura del proyecto

```
src/
  app/               — páginas y API Routes (Next.js App Router)
    (public)/        — landing, login, register
    (app)/           — experiencia del estudiante
    (admin)/         — panel administrativo
    (onboarding-flow)/ — flujo de onboarding
    api/             — BFF: endpoints protegidos con Firebase Admin
  components/        — componentes compartidos entre features
    auth/            — formularios y piezas de autenticación
    layout/          — navegación, sidebar, empty state
    ui/              — primitivos del design system (button, card, input…)
    landing/         — bloques de la landing pública
    legal/           — diálogos de términos y política
  features/          — módulos organizados por dominio de negocio
    auth/            — hook useAuth, servicio auth-client, tipos
    dashboard/       — componentes y tipos del dashboard estudiantil
    onboarding/      — flujo de pasos, hooks, tipos
    resources/       — centro de recursos institucionales
    campus/          — mapa y puntos de interés
    chatbot/         — interfaz NezBot y lógica de consulta
    profile/         — perfil del estudiante
    admin/           — panel administrativo, KPIs, tablas
  hooks/             — hooks globales compartidos entre features
  lib/               — Firebase client/admin, utils, validación, mocks
  types/             — tipos TypeScript globales compartidos
scripts/             — seed de base de datos (seed.mjs)
tests/               — tests E2E con Playwright (tests/e2e/)
```
