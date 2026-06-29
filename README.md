# Neztep

> Plataforma SaaS de onboarding universitario para acompañar a estudiantes durante su proceso de adaptación institucional.

---

## Descripción general

El ingreso a la universidad es uno de los momentos de mayor incertidumbre para un estudiante: nueva institución, nuevos sistemas, nuevos espacios y una enorme cantidad de información dispersa. Neztep resuelve ese problema centralizando el proceso de onboarding en una sola plataforma, guiando al estudiante paso a paso desde el primer día hasta que se siente parte de su comunidad universitaria.

**Objetivo:** acompañar activamente al estudiante durante las primeras semanas de vida universitaria, reduciendo la desorientación, el abandono temprano y la sobrecarga de consultas administrativas.

**Enfoque SaaS multiinstitucional:** cada universidad o instituto tiene su propia instancia lógica con datos, contenidos y configuración completamente aislados. Una misma plataforma puede servir a múltiples instituciones simultáneamente sin que sus datos se mezclen.

**Beneficios para estudiantes:**
- Ruta de onboarding guiada con progreso persistente y seguimiento paso a paso.
- Acceso centralizado a información institucional: recursos, eventos, campus y preguntas frecuentes.
- Asistente NezBot disponible desde el primer login para resolver dudas sin esperar atención presencial.

**Beneficios para instituciones:**
- Panel administrativo con métricas de adopción y progreso estudiantil en tiempo real.
- Gestión completa de contenidos y eventos directamente desde la plataforma.
- Independencia operativa: cada institución controla su propio catálogo de información.

---

## Funcionalidades implementadas

| Módulo | Estado | Descripción |
|--------|--------|-------------|
| Autenticación | Completo | Login, registro, sesión con cookie HttpOnly, logout con revocación de token, timeout de inactividad (30 min), redirección por rol |
| Dashboard estudiante | Completo | Resumen de progreso, próximos eventos, tareas pendientes, accesos rápidos, recursos destacados, previsualización del campus y NezBot |
| Onboarding guiado | Completo | Flujo de pasos con introducción por módulo, exploración de contenidos, progreso persistente en Firestore, recursos asociados por paso |
| Centro de recursos | Completo | Catálogo de contenido institucional con filtros por categoría, recurso destacado y CTA a NezBot |
| Eventos institucionales | Completo | Listado de próximos eventos con modal de detalle, vista completa de calendario con soporte para múltiples eventos por día |
| Campus | Completo | Mapa visual con puntos de interés reales desde Firestore, filtros por categoría, búsqueda, panel de detalle por punto |
| NezBot (chatbot) | Completo | Respuestas basadas en FAQs institucionales con scoring semántico por tokens, sugerencias relacionadas y fallback con correo de soporte |
| Perfil de usuario | Completo | Información del estudiante, estadísticas de progreso, tabs de actividad reciente, integración con onboarding y consultas derivadas |
| Panel administrativo | Completo | KPIs institucionales en tiempo real, gráfico de crecimiento de registros, usuarios recientes y feed de actividad |
| CRUD de recursos (admin) | Completo | Crear, editar y eliminar contenido institucional con validación de slug único y categorías configurables |
| CRUD de eventos (admin) | Completo | Crear, editar y eliminar eventos con estado draft/published y fechas de inicio y fin |
| Landing page | Completo | Página pública con propuesta de valor, características, cómo funciona y formulario de solicitud de demo institucional |
| Solicitud de demo | Completo | Formulario de contacto para instituciones con envío de email mediante Resend |
| PWA | Completo | Aplicación instalable en dispositivos móviles y escritorio con manifest, service worker y modo standalone |

---

## Arquitectura

Neztep sigue el patrón **BFF (Backend For Frontend)**: el servidor Next.js actúa como capa intermediaria entre el cliente y Firebase. El navegador nunca accede directamente a Firestore ni a las credenciales del Admin SDK.

```
Navegador (React / Next.js)
        │
        │  fetch → /api/*
        ▼
API Routes (Next.js — Node.js runtime)
        │
        │  verifySessionCookie()  →  Firebase Auth Admin SDK
        │  collection().get()     →  Firestore Admin SDK
        ▼
Firebase Admin SDK  (solo en servidor)
        │
        ├── Firebase Authentication  (gestión de sesiones y custom claims)
        └── Cloud Firestore          (datos institucionales por subcolección)
```

**Puntos clave:**

- **Session cookie HttpOnly** (`__session`): el cliente recibe una cookie opaca de 5 días generada por el Admin SDK. Nunca hay tokens en localStorage.
- **Custom claims como fuente de verdad**: `institutionId`, `role` y `uid` se leen exclusivamente del token decodificado en el servidor, nunca del body ni de query params.
- **Aislamiento multiinstitucional**: todo dato de una institución cuelga de `institutions/{institutionId}/`. Las API Routes filtran siempre por el `institutionId` del claim, no del cliente.
- **Server + Client Components**: los `page.tsx` son Server Components (thin wrappers); la lógica de estado e interacción vive en componentes `*ClientPage.tsx` marcados con `"use client"`.
- **Features por dominio**: cada módulo funcional encapsula sus propios componentes, hooks, servicios y tipos en `src/features/{feature}/`.

---

## Stack tecnológico

| Tecnología | Versión | Uso |
|---|---|---|
| Next.js | 15.5.18 | Framework full-stack — App Router, API Routes, middleware |
| React | 19.2.6 | UI declarativa |
| TypeScript | ^5.7.2 | Tipado estricto en todo el proyecto |
| Tailwind CSS | ^4.1.17 | Estilos utilitarios |
| shadcn/ui + Radix UI | — | Componentes accesibles (Dialog, DropdownMenu, Tabs, etc.) |
| Firebase (cliente) | ^12.14.0 | Autenticación en el navegador (signIn, signOut, getIdToken) |
| Firebase Admin | ^13.10.0 | Verificación de sesión y acceso a Firestore en el servidor |
| Resend | ^6.12.4 | Envío de emails transaccionales (solicitud de demo institucional) |
| Lucide React | ^0.468.0 | Iconografía |
| Vitest | ^2.1.8 | Tests unitarios y de componentes |
| Testing Library | ^15.0.0 | Renderizado de componentes en tests |
| Playwright | ^1.44.0 | Tests end-to-end |
| Vercel | — | Despliegue de la aplicación |

---

## Estructura del proyecto

```
neztep/
├── public/
│   ├── manifest.json              # Manifiesto PWA
│   ├── sw.js                      # Service Worker
│   ├── campus-map.png             # Imagen base del mapa de campus
│   └── *.png                      # Iconos e imágenes de marca
│
├── scripts/
│   ├── seed.mjs                   # Script principal de seed de Firestore
│   ├── set-admin.mjs              # Promueve un usuario a admin (custom claims)
│   └── seed-data/                 # Módulos de datos por colección
│       ├── institutions.mjs
│       ├── campuses.mjs
│       ├── careers.mjs
│       ├── onboarding-steps.mjs
│       ├── institutional-content.mjs
│       ├── faq-chatbot.mjs
│       ├── points-of-interest.mjs
│       ├── events.mjs
│       ├── demo-users.mjs
│       ├── demo-progress.mjs
│       ├── support-requests.mjs
│       └── audit-logs.mjs
│
└── src/
    ├── app/
    │   ├── (public)/              # Rutas públicas (sin sesión requerida)
    │   │   ├── page.tsx           # Landing page
    │   │   ├── login/page.tsx
    │   │   └── register/page.tsx
    │   ├── (app)/                 # Rutas de estudiante (sesión requerida)
    │   │   ├── dashboard/page.tsx
    │   │   ├── resources/page.tsx
    │   │   ├── events/page.tsx
    │   │   ├── campus/page.tsx
    │   │   ├── chatbot/page.tsx
    │   │   ├── profile/page.tsx
    │   │   └── demo-resource/[slug]/page.tsx
    │   ├── (onboarding-flow)/     # Flujo de onboarding
    │   │   └── onboarding/page.tsx
    │   ├── (admin)/               # Rutas de administrador
    │   │   ├── admin/page.tsx
    │   │   ├── admin/resources/page.tsx
    │   │   └── admin/events/page.tsx
    │   └── api/                   # API Routes (BFF)
    │       ├── auth/session/      # POST (crear sesión), DELETE (logout)
    │       ├── auth/register/     # POST (registro)
    │       ├── dashboard/         # GET (resumen del estudiante)
    │       ├── onboarding/        # GET/PATCH (pasos y progreso)
    │       ├── resources/         # GET (recursos institucionales)
    │       ├── events/            # GET (eventos publicados)
    │       ├── campus/            # GET (puntos de interés)
    │       ├── chatbot/           # GET (FAQs), POST (búsqueda semántica)
    │       ├── user/me/           # GET (perfil del usuario)
    │       ├── institutions/      # GET (datos públicos de institución)
    │       ├── contact-demo/      # POST (solicitud de demo)
    │       └── admin/             # stats, users, growth, resources, events, activity
    │
    ├── features/                  # Módulos por dominio de negocio
    │   ├── auth/
    │   ├── dashboard/
    │   ├── onboarding/
    │   ├── resources/
    │   ├── campus/
    │   ├── chatbot/
    │   ├── profile/
    │   └── admin/
    │
    ├── components/
    │   ├── ui/                    # Componentes base (Button, Card, Input, etc.)
    │   ├── auth/                  # Formularios y shells de autenticación
    │   ├── layout/                # Navbar, Sidebar, EmptyState, AdminNav
    │   ├── landing/               # Secciones de la landing page
    │   └── student/               # Componentes compartidos de estudiante
    │
    ├── hooks/                     # Hooks globales (useRegisterForm, usePwaInstall)
    ├── lib/                       # Firebase client/admin, utilidades, validaciones
    ├── middleware.ts               # Control de acceso a rutas
    └── types/                     # Tipos globales de TypeScript
```

---

## Módulos del sistema

### Autenticación

Flujo completo implementado con Firebase Auth en el cliente y Firebase Admin SDK en el servidor:

1. El usuario ingresa credenciales en `/login`. Firebase Auth los verifica y retorna un ID token.
2. El cliente hace `POST /api/auth/session` con el ID token.
3. El servidor lo verifica con el Admin SDK, genera una **session cookie HttpOnly** de 5 días y devuelve el `role`.
4. Según el rol, el cliente redirige a `/dashboard` (estudiante) o `/admin` (administrador).
5. El cierre de sesión revoca los refresh tokens en Firebase antes de limpiar la cookie.

El hook `useAuth` detecta inactividad del DOM durante 30 minutos consecutivos y ejecuta el logout automáticamente.

**Rutas públicas:** `/`, `/login`, `/register`  
**Rutas de estudiante:** `/dashboard`, `/onboarding`, `/resources`, `/events`, `/campus`, `/chatbot`, `/profile`  
**Rutas de administrador:** `/admin`, `/admin/resources`, `/admin/events`

---

### Dashboard estudiante

Vista principal al autenticarse. Carga 4 endpoints en paralelo:

- **Progreso de onboarding**: barra de avance, pasos completados y próximo paso pendiente.
- **Próximos eventos**: los eventos publicados más cercanos en el tiempo.
- **Tareas pendientes**: pasos de onboarding aún no completados con su prioridad.
- **Accesos rápidos**: accesos directos a recursos, campus, NezBot y eventos.

Incluye además un preview del campus, tarjeta de ayuda de NezBot y sección de contenido destacado.

---

### Onboarding guiado

Flujo interactivo que acompaña al estudiante a través de los pasos definidos por la institución:

- **Welcome screen**: presentación inicial del proceso y bienvenida a la institución.
- **Introducción por módulo**: cada paso muestra título, descripción, qué hacer, por qué importa y tiempo estimado.
- **Exploración de contenidos**: el estudiante navega los materiales y recursos asociados al paso.
- **Módulo completado**: al terminar cada paso se indica el avance y se desbloquea el siguiente módulo.
- **Pantalla de finalización**: cuando todos los pasos obligatorios están completados.

El progreso se persiste en Firestore en `userProgress` y se sincroniza entre sesiones y dispositivos.

---

### Centro de recursos

Catálogo de contenido institucional disponible para el estudiante:

- Banner del recurso destacado de la institución.
- Filtros por categoría: académico, administrativo, bienestar, servicios, salud, deportes, campus, digital.
- Cards de recursos con descripción, tipo de contenido y enlace.
- CTA a NezBot al pie de la página.

Los recursos se leen de la subcolección `institutionalContent` de la institución del usuario autenticado.

---

### Eventos institucionales

Módulo completo de gestión de eventos:

- **Vista de tarjetas**: próximos eventos con fecha, hora, tipo y estado.
- **Modal de detalle**: descripción completa, ubicación y fecha del evento seleccionado.
- **Vista de calendario completo**: vista mensual que agrupa múltiples eventos por día, permite navegar entre meses y seleccionar un día para ver sus eventos.

Solo se muestran eventos con `status: "published"`.

---

### Campus

Explorador visual de los espacios de la institución:

- **Mapa visual** con la imagen del campus y puntos de interés superpuestos con código de color por categoría.
- **Lista de puntos de interés**: filtrable por categoría (académico, administrativo, servicios, bienestar, salud, deportes) y buscable por nombre, descripción o edificio.
- **Panel de detalle**: al seleccionar un punto muestra nombre, categoría, piso, horario y descripción.
- La selección por defecto muestra solo los puntos marcados como `isFeatured`. La búsqueda y los filtros de categoría amplían la vista.

Los datos provienen de la subcolección `pointsOfInterest` en Firestore.

---

### NezBot

Asistente de preguntas frecuentes institucional:

- Busca respuestas en las FAQs de la subcolección `faqChatbot` de la institución.
- **Scoring semántico por tokens**: pondera keywords (×3), coincidencias en la pregunta (×2), coincidencias en la categoría (×2) y coincidencias en la respuesta (×1).
- Si la puntuación supera el umbral de 3, retorna la respuesta directa con su fuente.
- Si hay coincidencias parciales, retorna hasta 4 sugerencias de preguntas relacionadas.
- Si no hay coincidencias, muestra el correo de soporte configurado en el documento de la institución.
- Solo considera FAQs activas (`isActive: true`).

---

### Perfil

Información completa del estudiante autenticado:

- **Datos personales**: nombre, email, carrera, campus, año de ingreso.
- **Estadísticas**: porcentaje de onboarding completado, pasos completados, consultas derivadas y eventos próximos.
- **Tabs**:
  - Mi información — datos de perfil y carrera.
  - Mi integración — estado de los pasos de onboarding del estudiante.
  - Actividad reciente — historial de acciones (pasos completados, recursos visitados, consultas).
  - Consultas derivadas — solicitudes de soporte y su estado de resolución.

---

### Panel administrativo

Área exclusiva para usuarios con `role: "admin"` o `role: "superadmin"`.

**Dashboard (`/admin`):**
- KPIs institucionales: total de estudiantes registrados, tasa de finalización del onboarding, usuarios activos en los últimos 30 días.
- Gráfico de crecimiento de registros mensual.
- Tabla de usuarios recientes: nombre, carrera, campus y fecha de registro.
- Feed de actividad reciente: recursos y eventos creados o actualizados.

**Gestión de recursos (`/admin/resources`):**
- Tabla de recursos con acciones de edición y eliminación.
- Formulario de creación/edición: título, descripción, categoría, slug (validación de unicidad), URL, tipo de contenido y estado activo/inactivo.

**Gestión de eventos (`/admin/events`):**
- Tabla de eventos con acciones de edición y eliminación.
- Formulario de creación/edición: título, descripción, ubicación, fecha de inicio, fecha de fin opcional y estado (publicado / borrador).

---

## Modelo de datos en Firestore

Toda la información institucional se estructura bajo un único documento raíz por institución:

```
institutions/{institutionId}
    name, type, status, city, region, website, supportEmail

  ├── users/{uid}
  │       fullName, email, career, campus, role, firstLogin, entryYear

  ├── onboardingSteps/{stepId}
  │       title, description, category, order, isRequired,
  │       status, resourceUrl, contents[]

  ├── userProgress/{progressId}
  │       userId, stepId, status, completedAt

  ├── institutionalContent/{id}
  │       title, description, category, slug, contentType,
  │       url, isActive

  ├── faqChatbot/{faqId}
  │       question, answer, category, keywords[], isActive

  ├── pointsOfInterest/{pointId}
  │       name, description, category, building, floor,
  │       mapX, mapY, isActive, isFeatured

  ├── events/{eventId}
  │       title, description, location, startDate, endDate,
  │       status, isActive

  ├── supportRequests/{requestId}
  │       userId, subject, status, channel, createdAt

  ├── auditLogs/{logId}
  │       userId, action, targetId, targetType, createdAt

  ├── campuses/{campusId}
  │       name, city, region

  └── careers/{careerId}
          name, faculty, duration
```

**Índices compuestos requeridos** en Firestore Console o `firestore.indexes.json`:

| Colección | Campo 1 | Campo 2 | Usado en |
|---|---|---|---|
| `events` | `status` ASC | `startDate` ASC | `/api/events` |
| `onboardingSteps` | `status` ASC | `order` ASC | `/api/onboarding` |
| `userProgress` | `userId` ASC | `status` ASC | `/api/dashboard` |

---

## Instalación local

**Requisitos previos:** Node.js 20+, pnpm 9+, proyecto Firebase con Firestore y Authentication habilitados.

```bash
# 1. Clonar el repositorio
git clone https://github.com/Karenartc/neztep.git
cd neztep

# 2. Instalar dependencias
pnpm install

# 3. Crear el archivo de variables de entorno
cp .env.example .env.local
# Editar .env.local con las credenciales de Firebase
```

### Variables de entorno

```env
# Firebase — SDK cliente (expuesto al navegador)
# Obtener en: Firebase Console → Configuración del proyecto → Tus apps → App web
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase — Admin SDK (solo en servidor, nunca exponer al cliente)
# Obtener en: Firebase Console → Configuración del proyecto → Cuentas de servicio
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Resend — envío de emails transaccionales
RESEND_API_KEY=
```

> `FIREBASE_PRIVATE_KEY` debe incluir los saltos de línea como `\n` literales dentro de comillas dobles.

```bash
# 4. Poblar Firestore con datos de prueba
pnpm seed

# 5. Iniciar el servidor de desarrollo
pnpm dev
# → http://localhost:3000
```

---

## Seed de datos de prueba

El script pobla Firestore con datos para las instituciones `inst-demo-001`, `inst-demo-002` e `inst-demo-003`.

```bash
# Seed básico
node scripts/seed.mjs

# Seed con reset previo (elimina datos demo antes de insertar)
node scripts/seed.mjs --reset

# Seed institucional y masivo para demo
node scripts/seed.mjs --reset --with-demo-users

# Provisión separada de la cuenta real de login para Sofía
node scripts/provision-demo-sofia.mjs
```

**Datos generados:**

| Colección | Descripción |
|---|---|
| Instituciones | 3 instituciones demo (universidad, instituto, CFT) |
| Sedes | Sedes por institución |
| Carreras | Carreras por institución |
| Pasos de onboarding | Pasos con contenidos y recursos asociados |
| Contenido institucional | Recursos académicos, administrativos, de bienestar, etc. |
| FAQs del chatbot | Preguntas frecuentes con keywords y categorías |
| Puntos de interés | Mapa del campus con coordenadas y descripción |
| Eventos | Eventos publicados próximos |
| Usuarios demo (opcional) | 72 con onboarding completo, 30 parcial, 18 sin iniciar en Firestore |
| Progreso demo (opcional) | Registros de `userProgress` para la población demo masiva |
| Solicitudes de soporte (opcional) | Historial de consultas derivadas |
| Logs de auditoría (opcional) | Registro de acciones de administración |

Para usar durante el registro ingresar `inst-demo-001` como ID de institución.

### Flujo reproducible de demo

`node scripts/seed.mjs --reset --with-demo-users` deja la data institucional, la población masiva de Firestore y el progreso agregado para dashboard/admin.

`node scripts/provision-demo-sofia.mjs` crea o reutiliza la cuenta real de Firebase Auth de Sofía por email, obtiene su UID real y sincroniza:

- `institutions/inst-demo-001/users/{uid}`
- `institutions/inst-demo-001/userProgress/*` asociado a ese `uid`
- custom claims `institutionId` y `role`

El seed masivo no crea cuentas reales de Firebase Auth. Si quieres login reproducible para la defensa, ejecuta ambos comandos en ese orden.

**Credenciales demo de Sofía**

```text
Email: sofia.ramirez@estudiante.umv.demo.cl
Password: DemoSofia2026!
```

### Crear un usuario administrador

1. Registrarse en `/register` usando `inst-demo-001`.
2. Ejecutar el script de custom claims para promover al usuario:
   ```bash
   node scripts/set-admin.mjs <uid>
   ```
3. Cerrar sesión y volver a iniciarla para que el nuevo token con `role: "admin"` sea emitido.

---

## Scripts disponibles

| Script | Descripción |
|---|---|
| `pnpm dev` | Inicia el servidor de desarrollo en `http://localhost:3000` |
| `pnpm build` | Compila la aplicación para producción |
| `pnpm lint` | Ejecuta ESLint sobre todo el proyecto |
| `pnpm test` | Ejecuta los tests unitarios con Vitest |
| `pnpm test:unit` | Alias de `pnpm test` |
| `pnpm test:e2e` | Ejecuta los tests end-to-end con Playwright |
| `pnpm test:all` | Ejecuta unitarios y E2E en secuencia |
| `pnpm seed` | Pobla Firestore con datos de demostración |

---

## Despliegue en Vercel

### Variables de entorno

Configurar en Vercel → Settings → Environment Variables todas las variables definidas en `.env.local`.

> `FIREBASE_PRIVATE_KEY` debe pegarse con los `\n` literales tal como aparecen en el JSON de credenciales descargado desde Firebase Console. Vercel los interpreta correctamente.

### Dominios autorizados en Firebase

En Firebase Console → Authentication → Settings → Authorized domains, agregar:

- `localhost` (desarrollo local)
- El dominio de producción (ej. `neztep.vercel.app` o dominio propio)

### Consideraciones del Admin SDK

Las credenciales del Admin SDK (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`) solo se usan en el runtime de Node.js de las API Routes. No se exponen al navegador en ningún caso.

---

## PWA

Neztep es una Progressive Web App instalable en dispositivos móviles y de escritorio.

- **Manifest (`/manifest.json`):** define nombre, colores de tema, íconos y `"display": "standalone"` para ejecutarse sin barra de navegador.
- **Service Worker (`/sw.js`):** registrado automáticamente al cargar la aplicación.
- **Hook `usePwaInstall`:** detecta el evento `beforeinstallprompt` del navegador y expone una función `install()` para activar el diálogo de instalación nativo.
- **URL de inicio:** `/dashboard` — la PWA instalada aterriza directamente en el panel del estudiante.

Para instalar: en Chrome o Edge aparece el botón "Instalar" en la barra de direcciones al navegar por la aplicación. En dispositivos móviles, el navegador muestra el banner de "Agregar a pantalla de inicio".

---

## Testing

### Tests unitarios y de componentes

```bash
pnpm test
```

El proyecto cuenta con ~19 archivos de test distribuidos entre los módulos del sistema:

| Área | Archivos |
|---|---|
| Autenticación | `login-form.test.tsx`, `register-form.test.tsx` |
| Dashboard | `dashboard.test.tsx`, `events.test.ts`, `events-ui.test.tsx` |
| Onboarding | `onboarding.test.tsx`, `onboarding-flow-state.test.ts`, `resource-resolver.test.ts` |
| Admin | `admin-analytics.test.ts`, `admin-content.test.ts` |
| Campus | `campus.test.tsx` |
| Chatbot | `nezbot.test.tsx` |
| Perfil | `profile.test.tsx` |
| Hooks globales | `use-pwa-install.test.ts` |
| Landing | `landing-download-button.test.tsx`, `demo-request-modal.test.tsx` |
| Utilidades | `utils.test.ts`, `auth.test.ts`, `onboarding-progress.test.ts` |

### Tests end-to-end

```bash
pnpm test:e2e
```

Playwright ejecuta flujos completos de usuario en un navegador real contra la aplicación levantada.

---

## Estado del proyecto

```
Estado actual: MVP funcional
```

**Módulos completados con backend real:**

- Autenticación (login, registro, sesión, logout, roles, timeout de inactividad)
- Dashboard estudiantil con datos reales de Firestore
- Onboarding guiado con progreso persistente
- Centro de recursos institucionales
- Eventos con vista de calendario completo
- Campus con mapa visual y puntos de interés reales
- NezBot con búsqueda semántica sobre FAQs institucionales
- Perfil de usuario con estadísticas de onboarding
- Panel administrativo con KPIs en tiempo real
- CRUD completo de recursos institucionales (admin)
- CRUD completo de eventos institucionales (admin)
- Landing page con formulario de solicitud de demo
- PWA instalable

---

## Roadmap futuro

> Las funcionalidades listadas a continuación **no están implementadas** en el MVP actual.

- **IA generativa en NezBot** — reemplazar el scoring por tokens con un LLM para respuestas más naturales y contextuales.
- **Login con proveedores externos** — Google y Microsoft (botones presentes pero deshabilitados en el MVP).
- **Recuperación de contraseña** — flujo de reseteo de contraseña por email.
- **Mapa interactivo con geolocalización** — ubicación en tiempo real del estudiante dentro del campus.
- **Analítica predictiva** — identificación temprana de estudiantes en riesgo de abandono mediante patrones de uso.
- **CRUD de FAQs del chatbot desde el admin** — gestión de preguntas sin acceso a Firebase Console.
- **CRUD de puntos de interés del campus desde el admin** — gestión del mapa desde la plataforma.
- **Gestión institucional avanzada** — superadmin multiinstitucional con vista consolidada de todas las instituciones.
- **Integración con LMS** — conexión con Canvas, Moodle o Banner para sincronizar datos académicos.
- **Notificaciones push** — alertas de eventos, recordatorios de onboarding y actualizaciones institucionales.
- **App móvil nativa** — versión nativa para iOS y Android.
- **Exportación de métricas** — reportes de onboarding en CSV/PDF para uso institucional.
