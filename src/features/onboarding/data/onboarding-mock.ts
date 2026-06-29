import type { ExplorationItem, OnboardingModule } from "../types/onboarding-flow";

interface OnboardingVisualTemplate {
  duration: string;
  benefit: string;
  closingMessage: string;
  preview: string[];
  items: Array<Omit<ExplorationItem, "seen">>;
}

const DEFAULT_TEMPLATE: OnboardingVisualTemplate = {
  duration: "3 minutos",
  benefit:
    "Este paso es parte de tu ruta de integracion universitaria y te ayudara a comenzar con mas claridad.",
  closingMessage:
    "Has completado este paso del recorrido. Tu institucion puede ampliar este contenido en Firestore cuando el modelo incluya estos campos.",
  preview: ["Informacion institucional", "Recursos relevantes", "Siguiente paso recomendado"],
  items: [
    {
      id: "overview",
      title: "Resumen del paso",
      description: "Revisa la informacion principal asociada a este paso.",
      type: "info",
    },
  ],
};

export const ONBOARDING_VISUALS_BY_CATEGORY: Record<string, OnboardingVisualTemplate> = {
  institucion: {
    duration: "3 minutos",
    benefit:
      "Conocer tu institucion te da claridad sobre a quien acudir y donde encontrar apoyo desde el primer dia.",
    closingMessage:
      "Ahora conoces los aspectos fundamentales de tu institucion. Sabes donde encontrar informacion importante y como acceder a apoyo cuando lo necesites.",
    preview: [
      "Carta de bienvenida institucional",
      "Credencial estudiantil y accesos clave",
      "Programa de induccion de la primera semana",
    ],
    items: [
      {
        id: "welcome-letter",
        title: "Carta de bienvenida del rector",
        description: "Conoce el mensaje de bienvenida y los compromisos de tu institucion.",
        type: "document",
      },
      {
        id: "mission-values",
        title: "Credencial estudiantil",
        description: "Revisa donde encontrarla y en que espacios del campus te la pediran.",
        type: "document",
      },
      {
        id: "student-id",
        title: "Programa de induccion",
        description: "Consulta las actividades clave de tu primera semana en la universidad.",
        type: "info",
      },
    ],
  },
  plataformas: {
    duration: "5 minutos",
    benefit:
      "Dominar estas herramientas desde el inicio te permite gestionar tu vida academica sin fricciones.",
    closingMessage:
      "Ya conoces las plataformas que usaras durante tu carrera. Podras acceder a tus cursos, comunicarte con tus docentes y gestionar tu informacion academica.",
    preview: [
      "Sistema academico y registro de notas",
      "Correo institucional oficial",
      "Campus virtual y biblioteca digital",
    ],
    items: [
      {
        id: "academic-system",
        title: "Sistema academico",
        description: "Tu portal para revisar notas, horarios e inscripcion de cursos.",
        type: "info",
      },
      {
        id: "institutional-mail",
        title: "Correo institucional",
        description: "Comunicacion oficial entre estudiantes, docentes y administracion.",
        type: "document",
      },
      {
        id: "virtual-campus",
        title: "Campus virtual",
        description: "Accede a material de cursos, biblioteca digital y recursos de aprendizaje.",
        type: "info",
      },
    ],
  },
  academico: {
    duration: "4 minutos",
    benefit:
      "Entender los procesos academicos te ayuda a tomar decisiones informadas y evitar contratiempos durante el ano.",
    closingMessage:
      "Ahora entiendes mejor la dinamica academica. Podras planificar tu carrera y evitar contratiempos durante el ano.",
    preview: [
      "Calendario academico del ano",
      "Como funciona la matricula",
      "Sistema de calificaciones",
    ],
    items: [
      {
        id: "academic-calendar",
        title: "Calendario academico",
        description: "Fechas importantes del ano: inicio de clases, evaluaciones y vacaciones.",
        type: "document",
      },
      {
        id: "enrollment-process",
        title: "Proceso de matricula",
        description: "Aprende como inscribir tus cursos cada semestre.",
        type: "info",
      },
      {
        id: "grading-system",
        title: "Sistema de calificaciones",
        description: "Comprende como se evalua tu desempeno y como se calcula tu promedio.",
        type: "info",
      },
    ],
  },
  campus: {
    duration: "4 minutos",
    benefit:
      "Orientarte en el campus te da seguridad y te permite aprovechar los servicios disponibles para ti.",
    closingMessage:
      "Ya conoces el campus y sus espacios mas importantes. Podras moverte con confianza y aprovechar los recursos disponibles.",
    preview: [
      "Mapa referencial del campus",
      "Biblioteca y salas de estudio",
      "Servicios estudiantiles presenciales",
    ],
    items: [
      {
        id: "campus-map",
        title: "Mapa del campus",
        description: "Conoce la ubicacion de cada edificio, sala y servicio.",
        type: "map",
      },
      {
        id: "library-study",
        title: "Biblioteca y sala de estudio",
        description: "Recursos de aprendizaje disponibles para todos los estudiantes.",
        type: "document",
      },
      {
        id: "student-services",
        title: "Servicios estudiantiles",
        description: "Donde encontrar apoyo administrativo y atencion presencial.",
        type: "info",
      },
    ],
  },
  apoyo: {
    duration: "3 minutos",
    benefit:
      "Saber que tienes apoyo disponible hace toda la diferencia cuando los desafios academicos se hacen sentir.",
    closingMessage:
      "Ahora sabes que no estas solo. Tienes servicios de apoyo academico, emocional y vocacional disponibles cuando los necesites.",
    preview: [
      "Orientacion y consejeria estudiantil",
      "Programas de tutorias academicas",
      "Servicios de bienestar y salud",
    ],
    items: [
      {
        id: "guidance-center",
        title: "Centro de orientacion",
        description: "Consejeria estudiantil para apoyo emocional y orientacion vocacional.",
        type: "info",
      },
      {
        id: "tutoring-program",
        title: "Programa de tutorias",
        description: "Acompanamiento academico personalizado para mejorar tu desempeno.",
        type: "document",
      },
      {
        id: "wellbeing-services",
        title: "Servicios de bienestar",
        description: "Apoyo integral para tu salud fisica, mental y bienestar general.",
        type: "info",
      },
    ],
  },
};

export function getOnboardingVisualTemplate(category?: string | null): OnboardingVisualTemplate {
  if (!category) {
    return DEFAULT_TEMPLATE;
  }

  return ONBOARDING_VISUALS_BY_CATEGORY[category.toLowerCase()] ?? DEFAULT_TEMPLATE;
}

export function createMockOnboardingModule(
  overrides: Partial<OnboardingModule> = {},
): OnboardingModule {
  const template = getOnboardingVisualTemplate();

  return {
    id: overrides.id ?? "step-001",
    order: overrides.order ?? 1,
    title: overrides.title ?? "Conoce tu institucion",
    description:
      overrides.description ??
      "Antes de comenzar tus clases es importante conocer los recursos y servicios disponibles para ti.",
    benefit: overrides.benefit ?? template.benefit,
    closingMessage: overrides.closingMessage ?? template.closingMessage,
    duration: overrides.duration ?? template.duration,
    preview: overrides.preview ?? template.preview,
    items:
      overrides.items ??
      template.items.map((item) => ({
        ...item,
        seen: false,
      })),
    status: overrides.status ?? "available",
    resourceUrl: overrides.resourceUrl,
  };
}

const institucionVisuals = getOnboardingVisualTemplate("institucion");
const plataformasVisuals = getOnboardingVisualTemplate("plataformas");
const academicoVisuals = getOnboardingVisualTemplate("academico");
const campusVisuals = getOnboardingVisualTemplate("campus");
const apoyoVisuals = getOnboardingVisualTemplate("apoyo");

export const ONBOARDING_MODULES: OnboardingModule[] = [
  createMockOnboardingModule({
    id: "step-001",
    order: 1,
    title: "Conoce tu institucion",
    duration: institucionVisuals.duration,
    closingMessage: institucionVisuals.closingMessage,
    preview: institucionVisuals.preview,
    items: institucionVisuals.items.map((item) => ({ ...item, seen: false })),
    resourceUrl: "/demo-resource/induccion",
  }),
  createMockOnboardingModule({
    id: "step-002",
    order: 2,
    title: "Descubre tus plataformas",
    description:
      "Aprende a utilizar las herramientas digitales que seran parte de tu dia a dia academico.",
    duration: plataformasVisuals.duration,
    closingMessage: plataformasVisuals.closingMessage,
    preview: plataformasVisuals.preview,
    items: plataformasVisuals.items.map((item) => ({ ...item, seen: false })),
    status: "locked",
    resourceUrl: "/demo-resource/correo-institucional",
  }),
  createMockOnboardingModule({
    id: "step-004",
    order: 3,
    title: "Entiende tus procesos",
    description:
      "Comprende los procesos clave que guiaran tu trayectoria academica desde el primer dia.",
    duration: academicoVisuals.duration,
    closingMessage: academicoVisuals.closingMessage,
    preview: academicoVisuals.preview,
    items: academicoVisuals.items.map((item) => ({ ...item, seen: false })),
    status: "locked",
    resourceUrl: "/demo-resource/calendario-academico",
  }),
  createMockOnboardingModule({
    id: "step-006",
    order: 4,
    title: "Explora tu campus",
    description:
      "Aprende a orientarte en las instalaciones y descubre los espacios mas utiles para tu vida universitaria.",
    duration: campusVisuals.duration,
    closingMessage: campusVisuals.closingMessage,
    preview: campusVisuals.preview,
    items: campusVisuals.items.map((item) => ({ ...item, seen: false })),
    status: "locked",
    resourceUrl: "/demo-resource/servicios-campus",
  }),
  createMockOnboardingModule({
    id: "step-005",
    order: 5,
    title: "Encuentra apoyo",
    description:
      "Descubre todos los servicios disponibles para acompanarte durante tu carrera universitaria.",
    duration: apoyoVisuals.duration,
    closingMessage: apoyoVisuals.closingMessage,
    preview: apoyoVisuals.preview,
    items: apoyoVisuals.items.map((item) => ({ ...item, seen: false })),
    status: "locked",
    resourceUrl: "/demo-resource/bienestar-estudiantil",
  }),
  createMockOnboardingModule({
    id: "step-profile",
    order: 6,
    title: "Ya estas listo",
    description:
      "Finaliza personalizando tu perfil estudiantil para comenzar tu experiencia completa en Neztep.",
    status: "locked",
    resourceUrl: "/demo-resource/portal-estudiante",
  }),
];
