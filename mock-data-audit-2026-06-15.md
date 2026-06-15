# Mock Data Audit - 2026-06-15

## Resumen

- Categoria 1: mock usada como UI o metadata visual fija. Puede mantenerse temporalmente si Firestore no tiene esos campos.
- Categoria 2: mock usada para logica de negocio, flujo, estado o decisiones funcionales. Esta categoria se elimino del runtime productivo en onboarding.

## Archivos auditados

### `src/features/onboarding/data/onboarding-mock.ts`
- Categoria actual: `1`
- Antes:
  - Definia IDs, orden, desbloqueo, contenido y estado base del flujo de onboarding.
  - Se combinaba con `id-mapping.ts` para traducir entre IDs mock e IDs reales.
- Ahora sigue viniendo de mock:
  - `duration`
  - `closingMessage`
  - `preview`
  - `items`
- Ya viene de Firestore:
  - `id`
  - `title`
  - `description`
  - `order`
  - `status`
  - `resourceUrl`
  - `cantidad real de pasos`
- Puede eliminarse hoy:
  - No completo. El archivo sigue siendo necesario como metadata visual temporal.
- Requiere migracion antes de eliminarse:
  - Agregar a `institutions/{institutionId}/onboardingSteps` campos equivalentes para `duration`, `closingMessage`, `preview` e `items`.

### `src/features/onboarding/data/id-mapping.ts`
- Categoria anterior: `2`
- Estado: `eliminado`
- Antes:
  - Traducia IDs mock a IDs Firestore y viceversa.
  - Permitía que el flujo real siguiera dependiendo de IDs de mock.
- Ya viene de Firestore:
  - Navegacion por `step`
  - Persistencia de completitud
  - Resolucion del modulo actual
- Puede eliminarse hoy:
  - Si. Ya fue eliminado.
- Requiere migracion antes de eliminarse:
  - No.

### `src/features/onboarding/lib/flow-state.ts`
- Categoria afectada: `2` en runtime
- Cambio aplicado:
  - Dejo de construir el flujo desde `ONBOARDING_MODULES`.
  - Ahora construye modulos reales desde los pasos devueltos por `/api/onboarding`.
- Sigue viniendo de mock:
  - Solo metadata visual inyectada por categoria cuando Firestore no la trae.
- Ya viene de Firestore:
  - Orden, identidad, estado, seleccion inicial y desbloqueo secuencial.
- Puede eliminarse hoy:
  - No aplica; es codigo productivo.
- Requiere migracion antes de eliminar mocks remanentes:
  - Los mismos campos visuales del archivo anterior.

### `src/features/onboarding/hooks/use-onboarding-flow.ts`
- Categoria afectada: `2` en runtime
- Cambio aplicado:
  - Ya no inicializa ni sincroniza el flujo usando `ONBOARDING_MODULES`.
  - Ya no usa traduccion de IDs mock.
- Sigue viniendo de mock:
  - Solo contenido visual indirecto via plantillas por categoria.
- Ya viene de Firestore:
  - Lista de modulos
  - IDs reales en querystring
  - modulo actual
  - progreso y desbloqueo
- Puede eliminarse hoy:
  - No aplica.
- Requiere migracion antes de eliminar mocks remanentes:
  - Metadata visual del paso en Firestore.

### `src/app/(onboarding-flow)/onboarding/page.tsx`
- Categoria afectada: `2` en runtime
- Cambio aplicado:
  - `markStepCompleted` ahora usa el `currentModule.id` real de Firestore.
- Sigue viniendo de mock:
  - Nada para persistencia.
- Ya viene de Firestore:
  - ID del paso completado.
- Puede eliminarse hoy:
  - No aplica.
- Requiere migracion antes de eliminar mocks remanentes:
  - No.

### `src/features/resources/data/resources-mock.ts`
- Categoria actual: `1`
- Sigue viniendo de mock:
  - `FILTER_CATEGORIES`
  - `QUICK_LINKS`
  - `RECOMMENDED_RESOURCES`
  - `ALL_RESOURCES`
- Ya viene de Firestore:
  - Cards reales de recursos cargadas desde `institutionalContent` via `/api/resources`
  - Quick links visibles, cuando existen, se derivan de `apiResources`
- Puede eliminarse hoy:
  - `QUICK_LINKS`, `RECOMMENDED_RESOURCES` y `ALL_RESOURCES` no se usan en runtime productivo actual.
- Requiere migracion antes de eliminarse:
  - `FILTER_CATEGORIES` solo si se quiere que categorias y labels vengan configuradas desde Firestore.

### `src/features/campus/data/campus-mock.ts`
- Categoria actual: mixta
- Sigue viniendo de mock:
  - `FILTER_CHIPS` en runtime productivo
  - `MOCK_POINTS_OF_INTEREST` y `MOCK_BUILDING_DETAILS` para tests o referencia local
- Ya viene de Firestore:
  - `pointsOfInterest` via `/api/campus`
  - detalle basico construido desde respuesta real
- Puede eliminarse hoy:
  - `MOCK_POINTS_OF_INTEREST`
  - `MOCK_BUILDING_DETAILS`
  - Ambos no sostienen el runtime actual.
- Requiere migracion antes de eliminarse:
  - `FILTER_CHIPS` si se quiere administración institucional de filtros o labels por tenant.

### `src/features/chatbot/data/nezbot-mock.ts`
- Categoria actual: `1`
- Sigue viniendo de mock:
  - `SUGGESTED_QUESTIONS` en runtime productivo
  - `getMockResponse` y `RESPONSE_MATCHERS` usados en tests
- Ya viene de Firestore:
  - FAQ activas y matching real via `/api/chatbot`
- Puede eliminarse hoy:
  - `getMockResponse` y `RESPONSE_MATCHERS` si se ajustan tests para usar fixtures mas cercanas a `/api/chatbot`
- Requiere migracion antes de eliminarse:
  - `SUGGESTED_QUESTIONS` si se desea que las preguntas sugeridas sean configurables por institucion.

### `src/features/dashboard/data/dashboard-mock.ts`
- Categoria actual: `1`, pero no productiva
- Sigue viniendo de mock:
  - Fixtures para tests de componentes del dashboard
- Ya viene de Firestore:
  - Resumen de usuario via `/api/dashboard`
  - tareas pendientes via `/api/onboarding`
  - eventos via `/api/events`
  - puntos de campus via `/api/campus`
- Puede eliminarse hoy:
  - No si se quiere conservar cobertura actual de tests.
- Requiere migracion antes de eliminarse:
  - Reemplazar fixtures locales por builders o fixtures integradas basadas en contratos reales de API.

### `src/features/admin/data/admin-mock.ts`
- Categoria actual: `1`, no productiva
- Sigue viniendo de mock:
  - `mockKpis`, `mockActivity`, `mockUsers`
- Ya viene de Firestore:
  - KPIs reales via `/api/admin/stats`
  - usuarios recientes via `/api/admin/users`
  - crecimiento via `/api/admin/growth`
- Puede eliminarse hoy:
  - Si, el runtime actual no depende de este archivo.
- Requiere migracion antes de eliminarse:
  - Ninguna para produccion. Solo revisar si algun test futuro lo necesita.

### `src/features/profile/data/profile-mock.ts`
- Categoria actual: `1`, no productiva
- Sigue viniendo de mock:
  - `mockProfile`
  - `mockProfileStats`
  - `mockOnboardingSteps`
  - `mockConsultas`
  - `mockActivity`
- Ya viene de Firestore:
  - El header y datos base del perfil actual se alimentan desde `useAuth` y `/api/user/me`
- Puede eliminarse hoy:
  - Parcialmente si se limpian tests y exports que aun lo referencian.
- Requiere migracion antes de eliminarse:
  - Si se quiere un perfil completo real, faltan fuentes BFF para stats, actividad y consultas derivadas.

### `src/lib/mock/design-system.ts`
- Categoria actual: `1`
- Sigue viniendo de mock:
  - Colores, navegaciones, stats y tablas de showcase del route `/design-system`
- Ya viene de Firestore:
  - Nada. Es un showcase interno.
- Puede eliminarse hoy:
  - No recomendable mientras exista `/design-system`.
- Requiere migracion antes de eliminarse:
  - Ninguna; no corresponde a dominio productivo.

### `src/lib/mock/institutions.ts`
- Categoria actual: `1`
- Sigue viniendo de mock:
  - Lista tenant-scoped para UI publica de registro
- Ya viene de Firestore:
  - `api/institutions` y sus variantes existen para instituciones/campuses/careers reales
- Puede eliminarse hoy:
  - Solo si toda la UI de registro ya consume exclusivamente `/api/institutions`
- Requiere migracion antes de eliminarse:
  - Confirmar que no quede ningun selector publico consumiendo este archivo.

### `src/components/landing/landing-data.ts`
- Categoria actual: `1`
- Sigue viniendo de mock:
  - Copy e ilustracion estructurada de landing publica
- Ya viene de Firestore:
  - Nada; corresponde a marketing estatico
- Puede eliminarse hoy:
  - No aplica.
- Requiere migracion antes de eliminarse:
  - Solo si el marketing pasa a CMS.

## Categoria 2 eliminada hoy

- `src/features/onboarding/data/id-mapping.ts`
- Dependencia de `src/features/onboarding/data/onboarding-mock.ts` como fuente de IDs, orden, estado y navegacion del onboarding.

## Categoria 2 aun no encontrada en runtime productivo

- No detecte otros archivos mock sosteniendo logica de negocio real fuera de onboarding.
- Los demas casos activos corresponden a metadata visual, fixtures de tests o showcases internos.
