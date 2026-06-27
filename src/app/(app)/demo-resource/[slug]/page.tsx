import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";

interface Section {
  heading: string;
  items: string[];
}

interface ResourcePage {
  title: string;
  category: string;
  description: string;
  sections: Section[];
  contact?: string;
  schedule?: string;
  code?: string;
}

const PAGES: Record<string, ResourcePage> = {
  "calendario-academico": {
    title: "Calendario Académico 2025",
    category: "Académico",
    description:
      "Fechas clave del año académico: inicio de semestres, períodos de exámenes, receso de invierno y feriados institucionales.",
    sections: [
      {
        heading: "Primer semestre",
        items: [
          "Inicio de clases: 10 de marzo de 2025",
          "Período de inscripción de asignaturas: 24 feb – 7 mar",
          "Receso de invierno: 14 – 18 de julio",
          "Cierre de notas: 25 de julio",
        ],
      },
      {
        heading: "Segundo semestre",
        items: [
          "Inicio de clases: 11 de agosto de 2025",
          "Período de inscripción de asignaturas: 28 jul – 8 ago",
          "Exámenes finales: 1 – 19 de diciembre",
          "Cierre de notas: 23 de diciembre",
        ],
      },
      {
        heading: "Feriados institucionales",
        items: [
          "18 y 19 de septiembre — Fiestas Patrias",
          "31 de octubre — Día de la Reforma",
          "8 de diciembre — Inmaculada Concepción",
        ],
      },
    ],
    contact: "Secretaría Académica — secretaria.academica@umv.demo.cl",
    schedule: "Lunes a viernes, 9:00 – 14:00 h",
  },
  "portal-estudiante": {
    title: "Portal Académico UMV",
    category: "Digital",
    description:
      "Accede a tus notas, horarios, inscripción de ramos y solicitudes de documentos oficiales.",
    sections: [
      {
        heading: "Cómo ingresar",
        items: [
          "Ingresa a portal.umv.demo.cl",
          "Usa tu RUT como nombre de usuario (sin puntos, con guión)",
          "La contraseña inicial es tu fecha de nacimiento en formato DDMMAAAA",
          "Cambia tu contraseña en el primer inicio de sesión",
        ],
      },
      {
        heading: "Funciones disponibles",
        items: [
          "Consulta de notas y promedios por asignatura",
          "Horario de clases y salas asignadas",
          "Inscripción y eliminación de asignaturas",
          "Solicitud de certificados y documentos oficiales",
          "Historial académico y situación curricular",
        ],
      },
      {
        heading: "Soporte técnico",
        items: [
          "Problemas de acceso: Mesa de Ayuda TI — ti@umv.demo.cl",
          "Dudas académicas: Registro Académico — registro@umv.demo.cl",
        ],
      },
    ],
    contact: "Mesa de Ayuda TI — ti@umv.demo.cl",
    schedule: "Lunes a viernes, 8:30 – 18:00 h",
    code: "PORTAL-UMV-001",
  },
  "correo-institucional": {
    title: "Correo Institucional — Guía de Activación",
    category: "Digital",
    description:
      "Paso a paso para activar tu correo @umv.demo.cl y acceder a Microsoft 365.",
    sections: [
      {
        heading: "Pasos de activación",
        items: [
          "1. Ingresa a activacion.umv.demo.cl",
          "2. Usa tu RUT sin puntos (ej: 12345678-9) como usuario temporal",
          "3. Crea una contraseña de al menos 8 caracteres con mayúsculas y números",
          "4. Verifica tu número de celular con el código SMS enviado",
          "5. Tu correo quedará activo en máximo 2 horas hábiles",
        ],
      },
      {
        heading: "Qué incluye Microsoft 365",
        items: [
          "Correo @umv.demo.cl con 50 GB de almacenamiento",
          "OneDrive con 1 TB de espacio en la nube",
          "Word, Excel y PowerPoint en línea y en escritorio (hasta 5 dispositivos)",
          "Microsoft Teams para comunicación con docentes y compañeros",
        ],
      },
      {
        heading: "Problemas frecuentes",
        items: [
          "No recibí el SMS: verifica que tu número esté registrado en matrícula",
          "Contraseña olvidada: recuperación en activacion.umv.demo.cl/recuperar",
          "Error de inicio de sesión: espera 30 min antes de intentar de nuevo",
        ],
      },
    ],
    contact: "Mesa de Ayuda TI — ti@umv.demo.cl",
    schedule: "Lunes a viernes, 8:30 – 18:00 h",
    code: "CORREO-M365-002",
  },
  "inscripcion-asignaturas": {
    title: "Inscripción de Asignaturas",
    category: "Académico",
    description:
      "Instrucciones y fechas para inscribir o eliminar ramos en el portal académico cada semestre.",
    sections: [
      {
        heading: "Período de inscripción",
        items: [
          "Primer semestre: 24 de febrero al 7 de marzo de 2025",
          "Segundo semestre: 28 de julio al 8 de agosto de 2025",
          "Período de eliminación (primer semestre): hasta el 21 de marzo",
          "Período de eliminación (segundo semestre): hasta el 22 de agosto",
        ],
      },
      {
        heading: "Requisitos",
        items: [
          "No tener deuda de matrícula vigente",
          "Haber completado la validación de documentos en Registro Académico",
          "Cumplir los prerrequisitos de cada asignatura",
          "Respetar los cupos máximos por sección",
        ],
      },
      {
        heading: "Cómo inscribir",
        items: [
          "Accede al Portal Académico con tu cuenta institucional",
          "Ve a Inscripción > Oferta de Asignaturas",
          "Selecciona el ramo y la sección deseada",
          "Confirma la inscripción y descarga el comprobante",
        ],
      },
    ],
    contact: "Registro Académico — registro@umv.demo.cl",
    schedule: "Lunes a viernes, 9:00 – 14:00 h",
  },
  "becas-beneficios": {
    title: "Becas y Ayuda Estudiantil",
    category: "Financiero",
    description:
      "Información sobre becas internas, Crédito con Aval del Estado (CAE), FSCU y convenios de financiamiento disponibles.",
    sections: [
      {
        heading: "Becas institucionales",
        items: [
          "Beca de Excelencia Académica — 50% de arancel, promedio ≥ 6.0",
          "Beca Socioeconómica — hasta 80% de arancel, según estudio socioeconómico",
          "Beca Deportiva — disponible para representantes institucionales",
          "Beca Hermanos — 20% de descuento por cada hermano matriculado",
        ],
      },
      {
        heading: "Beneficios estatales",
        items: [
          "Gratuidad MINEDUC — para estudiantes que cumplan los requisitos de ingreso",
          "Crédito con Aval del Estado (CAE) — solicitud en bancos participantes",
          "Fondo Solidario de Crédito Universitario (FSCU)",
          "Becas JUNAEB — alimentación, salud y transporte",
        ],
      },
      {
        heading: "Proceso de postulación",
        items: [
          "1. Completa el formulario en bienestar.umv.demo.cl",
          "2. Adjunta los documentos requeridos (liquidaciones, certificados)",
          "3. Espera la resolución dentro de 15 días hábiles",
          "4. El beneficio se aplica desde el siguiente mes de aprobación",
        ],
      },
    ],
    contact: "Dirección de Bienestar — bienestar@umv.demo.cl",
    schedule: "Lunes a jueves, 9:00 – 16:00 h — Viernes, 9:00 – 14:00 h",
    code: "BEC-2025-EST",
  },
  "biblioteca-digital": {
    title: "Biblioteca Digital UMV",
    category: "Académico",
    description:
      "Acceso a bases de datos, revistas científicas, libros digitales y repositorio institucional.",
    sections: [
      {
        heading: "Bases de datos disponibles",
        items: [
          "EBSCO Academic — más de 8.000 revistas científicas",
          "ScienceDirect — artículos de ciencia, tecnología y medicina",
          "JSTOR — ciencias sociales, humanidades y arte",
          "Scopus — índice de citas y métricas de impacto",
        ],
      },
      {
        heading: "Recursos de acceso libre",
        items: [
          "Google Scholar — indexación de publicaciones académicas",
          "Repositorio UMV — tesis, memorias y publicaciones institucionales",
          "SciELO — revistas latinoamericanas de acceso abierto",
        ],
      },
      {
        heading: "Cómo acceder",
        items: [
          "Dentro del campus: acceso directo en biblioteca.umv.demo.cl",
          "Fuera del campus: usa el proxy con tu cuenta institucional",
          "Capacitaciones: todos los miércoles 11:00 – 12:00 h en Sala 2, Biblioteca",
        ],
      },
    ],
    contact: "Biblioteca Central — biblioteca@umv.demo.cl",
    schedule: "Lunes a viernes, 8:00 – 21:00 h — Sábado, 9:00 – 14:00 h",
  },
  "bienestar-estudiantil": {
    title: "Bienestar Estudiantil — Servicios y Programas",
    category: "Bienestar",
    description:
      "Punto de apoyo para orientacion, salud estudiantil, apoyo economico y derivacion cuando no sabes a quien acudir.",
    sections: [
      {
        heading: "Cuando te puede ayudar",
        items: [
          "Si te sientes perdida en tu primer dia y no sabes a que oficina ir.",
          "Si necesitas apoyo socioeconomico, TNE o derivacion a otro servicio.",
          "Si buscas orientacion psicologica o acompanamiento de adaptacion.",
          "Si necesitas ubicar un servicio clave del campus sin seguir dando vueltas.",
        ],
      },
      {
        heading: "Como solicitar atencion",
        items: [
          "Atencion presencial: Edificio C, piso 2.",
          "Si es una duda rapida de primer dia, puedes acercarte sin cita.",
          "Para apoyo psicologico o seguimiento, agenda desde bienestar.umv.demo.cl.",
          "Si corresponde otro tramite, te derivan a Registro Academico, Enfermeria o Mesa de Ayuda TI.",
        ],
      },
    ],
    contact: "Bienestar / CAE — bienestar@umv.demo.cl",
    schedule: "Lunes a viernes, 9:00 – 18:00 h",
    code: "BIEN-EST-003",
  },
  "apoyo-psicologico": {
    title: "Centro de Apoyo Psicológico",
    category: "Bienestar",
    description:
      "Atención psicológica gratuita, talleres de manejo del estrés y orientación personal para estudiantes.",
    sections: [
      {
        heading: "Atenciones disponibles",
        items: [
          "Orientación psicológica individual (hasta 8 sesiones gratuitas por año)",
          "Talleres de manejo del estrés — grupos de 8 personas máximo",
          "Taller de técnicas de estudio y organización del tiempo",
          "Grupos de apoyo en períodos de exámenes",
        ],
      },
      {
        heading: "Cómo pedir hora",
        items: [
          "1. Ingresa a bienestar.umv.demo.cl/psicologia",
          "2. Completa el formulario de solicitud de atención",
          "3. Recibirás confirmación de hora en tu correo institucional",
          "Atención de urgencia: preséntate directamente en Edificio C, Piso 1",
        ],
      },
    ],
    contact: "Psicología Estudiantil — psicologia@umv.demo.cl",
    schedule: "Lunes a viernes, 9:00 – 17:30 h",
  },
  "tne-credencial": {
    title: "Tarjeta Nacional del Estudiante (TNE)",
    category: "Financiero",
    description:
      "Cómo tramitar tu TNE para obtener descuentos en transporte y comercios adheridos.",
    sections: [
      {
        heading: "Requisitos",
        items: [
          "Ser alumno regular con carga académica mínima de 30% de la carga completa",
          "Tener matrícula vigente para el año académico en curso",
          "Foto carnet actualizada (disponible en plataforma TNE)",
          "RUN vigente en Registro Civil",
        ],
      },
      {
        heading: "Proceso de solicitud",
        items: [
          "1. Ingresa a tne.cl y crea tu cuenta con tu RUT",
          "2. Sube una fotografía carnet (fondo blanco, cara visible)",
          "3. La institución valida tu matrícula en un plazo de 5 días hábiles",
          "4. Retira tu TNE en la oficina de Bienestar, Edificio C",
        ],
      },
      {
        heading: "Beneficios",
        items: [
          "50% de descuento en transporte público (Transantiago y Metro)",
          "Descuentos en cines, museos, librerías y comercios adheridos",
          "Acceso a tarifas reducidas en actividades deportivas y culturales",
        ],
      },
    ],
    contact: "Bienestar Estudiantil — bienestar@umv.demo.cl",
    schedule: "Lunes a viernes, 9:00 – 14:00 h",
    code: "TNE-UMV-2025",
  },
  "bienvenida-institucional": {
    title: "Bienvenida institucional",
    category: "Primer dia",
    description:
      "Guia breve para que Sofia se ubique en su primer dia: que revisar hoy, donde ver su horario y a quien pedir ayuda si se pierde.",
    sections: [
      {
        heading: "Que revisar hoy",
        items: [
          "Confirma tu horario y sala en el Portal Academico antes de moverte por el campus.",
          "Guarda los puntos clave: Registro Academico, Biblioteca, Bienestar / CAE y Mesa de Ayuda TI.",
          "Revisa si hoy tienes actividad de induccion o bienvenida por carrera.",
        ],
      },
      {
        heading: "Plataformas que debes activar",
        items: [
          "Correo institucional para recibir avisos oficiales.",
          "Portal Academico para horario, salas, notas y tramites.",
          "Campus virtual si tu carrera ya habilito materiales o anuncios.",
        ],
      },
      {
        heading: "Si te pierdes o necesitas ayuda",
        items: [
          "Pregunta en Bienestar / CAE si necesitas orientacion general presencial.",
          "Ve a Registro Academico si tu duda es de horario, salas o tramites.",
          "Acude a Mesa de Ayuda TI si no puedes entrar al correo o al portal.",
          "Guarda este recurso para usarlo durante tu primera semana.",
        ],
      },
    ],
    contact: "Orientacion primer dia — bienvenida@umv.demo.cl",
    schedule: "Disponible durante toda la semana de induccion",
    code: "BIENV-UMV-001",
  },
  "credencial-estudiantil": {
    title: "Credencial Estudiantil UMV",
    category: "Administrativo",
    description:
      "Donde retirar o revisar tu credencial y para que te servira durante tus primeros dias en el campus.",
    sections: [
      {
        heading: "Donde encontrarla",
        items: [
          "Credencial digital: revisala en el Portal Academico, seccion Perfil.",
          "Credencial fisica: retiro presencial en Registro Academico, Edificio A, piso 1.",
          "Para retirarla presenta tu cedula de identidad o pasaporte vigente.",
        ],
      },
      {
        heading: "Para que la usaras",
        items: [
          "Para identificarte en Biblioteca Central y otros servicios del campus.",
          "Para actividades de induccion y tramites de estudiante regular.",
          "Para beneficios internos que requieren validar tu condicion de estudiante.",
        ],
      },
      {
        heading: "Si aun no aparece disponible",
        items: [
          "Verifica que tu matricula este confirmada en el sistema.",
          "Espera hasta 72 horas habiles despues de activar tu cuenta institucional.",
          "Si sigues sin verla, consulta en Registro Academico o escribe a credencial@umv.demo.cl.",
        ],
      },
    ],
    contact: "Registro Académico — credencial@umv.demo.cl",
    schedule: "Lunes a viernes, 9:00 – 14:00 h",
    code: "CRED-UMV-001",
  },
  "justificar-inasistencia": {
    title: "Justificacion de inasistencia y certificados medicos",
    category: "Academico",
    description:
      "Que plazo tienes, que documento debes subir y donde pedir ayuda si faltaste a clases por salud u otra causa justificada.",
    sections: [
      {
        heading: "Plazo",
        items: [
          "Ingresa tu solicitud dentro de 48 horas habiles desde la inasistencia.",
          "Si tu carrera pide respaldo adicional, subelo en la misma solicitud.",
          "No esperes a fin de semana o cierre de mes para avisar.",
        ],
      },
      {
        heading: "Documentos",
        items: [
          "Certificado medico o documento de respaldo legible.",
          "Fecha de la inasistencia y asignatura afectada.",
          "Si faltaste a mas de una clase, incluye todas las fechas en la solicitud.",
        ],
      },
      {
        heading: "Canal y ubicacion",
        items: [
          "Canal principal: Portal Academico > Solicitudes > Justificar inasistencia.",
          "Apoyo presencial: Registro Academico, Edificio A, piso 1.",
          "Si la ausencia fue por salud y necesitas orientacion adicional, Enfermeria esta en Edificio A, piso 1.",
        ],
      },
    ],
    contact: "Registro Academico — registro@umv.demo.cl",
    schedule: "Lunes a viernes, 9:00 – 14:00 h",
    code: "JUST-INA-001",
  },
  "certificados": {
    title: "Certificados y Documentos Oficiales",
    category: "Administrativo",
    description:
      "Solicita certificados de alumno regular, concentración de notas, situación académica y más.",
    sections: [
      {
        heading: "Documentos disponibles",
        items: [
          "Certificado de alumno regular",
          "Concentración de notas (por semestre o acumulado)",
          "Certificado de situación académica",
          "Carta de presentación institucional",
          "Certificado de egreso (para egresados)",
        ],
      },
      {
        heading: "Cómo solicitarlos",
        items: [
          "Accede al Portal Académico > Solicitudes",
          "Selecciona el tipo de documento y el idioma (español / inglés)",
          "Los certificados digitales están disponibles en 24 horas hábiles",
          "Los documentos físicos se retiran en Registro Académico, Edificio A",
        ],
      },
    ],
    contact: "Registro Académico — registro@umv.demo.cl",
    schedule: "Lunes a viernes, 9:00 – 14:00 h",
    code: "CERT-REQ-UMV",
  },
  "mesa-ayuda-ti": {
    title: "Mesa de Ayuda TI",
    category: "Digital",
    description:
      "Soporte técnico para equipos, redes, plataformas digitales y cuentas institucionales.",
    sections: [
      {
        heading: "Servicios de soporte",
        items: [
          "Recuperación y reseteo de contraseñas institucionales",
          "Soporte para plataformas: Portal Académico, correo, LMS",
          "Conexión a la red WiFi institucional (UMV-Campus / UMV-Alumnos)",
          "Préstamo de equipos computacionales para uso en campus",
          "Reporte de fallas en salas de computación",
        ],
      },
      {
        heading: "Canales de atención",
        items: [
          "Presencial: Edificio B, Piso 2 — sin cita",
          "Correo: ti@umv.demo.cl (respuesta en 24 h hábiles)",
          "Teléfono: +56 2 2345 6789 interno 3100",
          "Portal de tickets: soporte.umv.demo.cl",
        ],
      },
    ],
    contact: "Mesa de Ayuda TI — ti@umv.demo.cl",
    schedule: "Lunes a viernes, 8:30 – 18:00 h",
    code: "TI-SUPP-001",
  },
  "emergencia-campus": {
    title: "Plan de Emergencias y Evacuación",
    category: "Administrativo",
    description:
      "Procedimientos ante sismos, incendios y otras emergencias. Rutas de evacuación por edificio.",
    sections: [
      {
        heading: "Ante un sismo",
        items: [
          "Mantén la calma. Aléjate de ventanas y objetos que puedan caer",
          "Busca refugio bajo escritorios resistentes o marcos de puerta",
          "Al cesar el movimiento, evacua por la ruta señalizada más cercana",
          "Dirígete a la zona de seguridad asignada a tu edificio",
          "No uses ascensores durante o después del sismo",
        ],
      },
      {
        heading: "Ante un incendio",
        items: [
          "Activa la alarma de emergencia más cercana",
          "Llama al 132 (Bomberos) indicando la dirección del campus",
          "Evacua por las salidas de emergencia, no uses ascensores",
          "Cierra puertas al salir para contener el fuego",
          "Reúnete en la zona de seguridad de tu edificio",
        ],
      },
      {
        heading: "Zonas de seguridad",
        items: [
          "Edificios A y B → Patio Central",
          "Edificio C → Estacionamiento Norte",
          "Edificio D y E → Cancha de fútbol",
          "Biblioteca y Edificio F → Acceso principal campus",
        ],
      },
    ],
    contact: "Seguridad Campus — seguridad@umv.demo.cl",
    schedule: "Guardia 24/7 — Teléfono: +56 2 2345 6799",
  },
  "servicios-campus": {
    title: "Servicios del Campus",
    category: "Administrativo",
    description:
      "Ubica rapido los servicios presenciales que mas vas a necesitar durante tu primer dia en el campus.",
    sections: [
      {
        heading: "Para orientarte y estudiar",
        items: [
          "Biblioteca Central — Edificio B, piso 1.",
          "Registro Academico — Edificio A, piso 1.",
          "Bienestar / CAE — Edificio C, piso 2.",
        ],
      },
      {
        heading: "Si necesitas ayuda o salud",
        items: [
          "Mesa de Ayuda TI — Edificio A, piso 1.",
          "Enfermeria — Edificio A, piso 1.",
          "Bienestar / CAE — Edificio C, piso 2.",
        ],
      },
      {
        heading: "Para resolver lo practico",
        items: [
          "Casino Universitario — Edificio D, piso 1.",
          "Si no sabes donde ir primero, parte por Registro Academico o Bienestar / CAE.",
          "Estos puntos coinciden con el mapa del campus y el buscador de POI.",
        ],
      },
    ],
    contact: "Administración Campus — campus@umv.demo.cl",
    schedule: "Lunes a viernes, 8:00 – 21:00 h — Sábado, 9:00 – 14:00 h",
  },
  "induccion": {
    title: "Actividades de Inducción para Estudiantes Nuevos",
    category: "Académico",
    description:
      "Programa completo de la semana de inducción: recorridos, charlas, ferias y actividades de integración.",
    sections: [
      {
        heading: "Programa de la semana",
        items: [
          "Lunes — Ceremonia de bienvenida (Auditorio Central, 10:00 h)",
          "Martes — Recorrido guiado por el campus (grupos por carrera)",
          "Miércoles — Feria de servicios estudiantiles (Patio Central, 10:00 – 16:00 h)",
          "Jueves — Charlas por facultad y presentación de docentes",
          "Viernes — Actividades de integración y juegos deportivos",
        ],
      },
      {
        heading: "Qué traer",
        items: [
          "Documentos de identidad (RUT o pasaporte)",
          "Comprobante de matrícula",
          "Material de escritura para tomar notas",
          "Ropa cómoda para actividades del viernes",
        ],
      },
    ],
    contact: "Coordinación de Inducción — induccion@umv.demo.cl",
    schedule: "Ver programa diario en tu correo institucional",
  },
  "registro-academico": {
    title: "Registro Académico — Contacto y Trámites",
    category: "Administrativo",
    description:
      "Consultas sobre matrícula, cambios de carrera, convalidaciones y retiros.",
    sections: [
      {
        heading: "Trámites frecuentes",
        items: [
          "Renovación de matrícula (anual, en diciembre)",
          "Cambio de carrera o sede (período de postulación: julio – agosto)",
          "Convalidación de asignaturas cursadas en otras instituciones",
          "Retiro temporal o definitivo de la institución",
          "Solicitud de documentos y certificados",
        ],
      },
      {
        heading: "Cómo contactarnos",
        items: [
          "Presencial: Edificio A, Piso 1 — Ventanilla de Registro",
          "Correo: registro@umv.demo.cl",
          "Teléfono: +56 2 2345 6780 (interno 1100)",
          "Portal: portal.umv.demo.cl > Solicitudes",
        ],
      },
    ],
    contact: "Registro Académico — registro@umv.demo.cl",
    schedule: "Lunes a viernes, 9:00 – 14:00 h",
    code: "REG-AC-UMV",
  },
  "salud-estudiantil": {
    title: "Programa de Salud Estudiantil",
    category: "Bienestar",
    description:
      "Servicio de enfermería, atención de primeros auxilios y programas de salud preventiva en el campus.",
    sections: [
      {
        heading: "Servicios",
        items: [
          "Atención de urgencias menores y primeros auxilios",
          "Control de presión arterial y glicemia",
          "Vacunación en campañas estacionales (influenza, COVID)",
          "Derivación a centros de salud externos cuando corresponda",
        ],
      },
    ],
    contact: "Enfermería Campus — enfermeria@umv.demo.cl",
    schedule: "Lunes a viernes, 8:30 – 17:30 h",
  },
  "deportes": {
    title: "Deportes y Recreación",
    category: "Bienestar",
    description:
      "Canchas deportivas, talleres de actividad física y equipos representativos de la universidad.",
    sections: [
      {
        heading: "Instalaciones",
        items: [
          "Cancha de fútbol (césped sintético) — Sector Norte del Campus",
          "Cancha de básquetbol y vóleibol — Edificio Deportivo",
          "Sala de pesas y cardio — Edificio Deportivo, Piso 1",
          "Multicancha techada — disponible para reserva grupal",
        ],
      },
      {
        heading: "Talleres y equipos",
        items: [
          "Taller de yoga y mindfulness — martes y jueves 18:00 h",
          "Equipo de fútbol representativo — entrenamientos lunes y miércoles 17:00 h",
          "Equipo de básquetbol — martes y jueves 18:30 h",
          "Reserva de canchas en deportes.umv.demo.cl",
        ],
      },
    ],
    contact: "Dirección de Deportes — deportes@umv.demo.cl",
    schedule: "Instalaciones abiertas: lunes a sábado, 8:00 – 21:00 h",
  },
  "reglamento-estudiantil": {
    title: "Reglamento del Estudiante UMV",
    category: "Administrativo",
    description:
      "Normativa que rige la vida académica y disciplinaria de todos los estudiantes de la universidad.",
    sections: [
      {
        heading: "Aspectos académicos",
        items: [
          "Asistencia mínima obligatoria: 75% de las clases por asignatura",
          "Nota de aprobación mínima: 4.0 en escala de 1 a 7",
          "Reprobación por inasistencia se registra como nota 1.0",
          "Plagio académico se sanciona con calificación 1.0 y proceso disciplinario",
        ],
      },
      {
        heading: "Derechos del estudiante",
        items: [
          "Derecho a revisión de notas dentro de los 5 días hábiles posteriores a la publicación",
          "Derecho a apelar sanciones disciplinarias ante el Director de Carrera",
          "Derecho a acceder a todos los servicios de bienestar y apoyo disponibles",
        ],
      },
    ],
    contact: "Secretaría de Estudios — secretaria@umv.demo.cl",
    schedule: "Lunes a viernes, 9:00 – 17:00 h",
    code: "REG-EST-2025",
  },
  "lms": {
    title: "Plataforma de Aprendizaje en Línea (LMS)",
    category: "Digital",
    description:
      "Accede a tus cursos, materiales, tareas y foros a través de la plataforma de aprendizaje virtual.",
    sections: [
      {
        heading: "Cómo acceder",
        items: [
          "Ingresa a campus.umv.demo.cl con tu cuenta institucional",
          "Verás automáticamente los cursos en que estás inscrito",
          "La plataforma funciona en computador, tablet y smartphone",
        ],
      },
      {
        heading: "Funciones principales",
        items: [
          "Descarga de materiales de estudio (presentaciones, guías, bibliografía)",
          "Entrega de tareas y trabajos en línea",
          "Foros de discusión por asignatura",
          "Avisos y comunicaciones de cada docente",
          "Revisión de notas de evaluaciones en línea",
        ],
      },
    ],
    contact: "Soporte LMS — ti@umv.demo.cl",
    schedule: "Plataforma disponible 24/7 — Soporte TI en horario hábil",
    code: "LMS-UMV-2025",
  },
  "fondos-solidarios": {
    title: "Fondos Solidarios y Apoyo Económico de Emergencia",
    category: "Financiero",
    description:
      "Fondos para situaciones imprevistas: pérdida de empleo familiar, gastos médicos u otras emergencias.",
    sections: [
      {
        heading: "Tipos de apoyo",
        items: [
          "Fondo de emergencia — hasta $250.000 no reembolsable",
          "Apoyo de alimentación — bonos de casino por 30 días",
          "Apoyo en transporte — carga en Bip! por 30 días",
          "Préstamo solidario — hasta $500.000 con devolución en cuotas",
        ],
      },
      {
        heading: "Cómo postular",
        items: [
          "1. Completa el formulario en bienestar.umv.demo.cl/emergencia",
          "2. Adjunta documentos que acrediten la situación (boletas, certificados médicos)",
          "3. Entrevista con Asistente Social dentro de 3 días hábiles",
          "4. Resolución comunicada por correo institucional en 5 días hábiles",
        ],
      },
    ],
    contact: "Asistente Social — asistente.social@umv.demo.cl",
    schedule: "Lunes a viernes, 9:00 – 16:00 h",
    code: "FOND-SOL-2025",
  },
  "vinculacion": {
    title: "Vinculación con el Medio",
    category: "Académico",
    description:
      "Prácticas profesionales, voluntariado, proyectos comunitarios y empleabilidad.",
    sections: [
      {
        heading: "Prácticas profesionales",
        items: [
          "Banco de empleos y prácticas en empleabilidad.umv.demo.cl",
          "Ferias de empleabilidad semestrales",
          "Talleres de elaboración de currículum y entrevistas",
        ],
      },
      {
        heading: "Voluntariado",
        items: [
          "Programa de tutoría comunitaria en colegios municipales",
          "Proyectos de extensión con organizaciones sociales",
          "Registro de horas de voluntariado para el portafolio estudiantil",
        ],
      },
    ],
    contact: "Dirección de Vinculación — vinculacion@umv.demo.cl",
    schedule: "Lunes a viernes, 9:00 – 17:00 h",
  },
  "tutorias": {
    title: "Programa de Tutorías Académicas",
    category: "Académico",
    description:
      "Apoyo entre pares: tutores estudiantiles en matemáticas, lenguaje, inglés y ciencias básicas.",
    sections: [
      {
        heading: "Asignaturas disponibles",
        items: [
          "Matemáticas I y II",
          "Cálculo diferencial e integral",
          "Inglés técnico básico",
          "Comprensión lectora y redacción académica",
          "Física I",
        ],
      },
      {
        heading: "Cómo acceder",
        items: [
          "Sesiones grupales: martes y jueves 16:00 – 18:00 h, Sala E201",
          "Tutorías individuales: agenda en tutorias.umv.demo.cl",
          "Servicio gratuito para todos los estudiantes matriculados",
        ],
      },
    ],
    contact: "Coordinación de Tutorías — tutorias@umv.demo.cl",
    schedule: "Lunes a viernes, 14:00 – 19:00 h",
  },
  "privacidad": {
    title: "Política de Privacidad y Protección de Datos",
    category: "Administrativo",
    description:
      "Cómo la universidad recopila, usa y protege tus datos personales de acuerdo a la Ley 19.628.",
    sections: [
      {
        heading: "Datos que recopilamos",
        items: [
          "Datos de identificación: RUT, nombre, fecha de nacimiento",
          "Información académica: carrera, notas, asistencia",
          "Datos de contacto: correo, teléfono, dirección",
          "Datos de uso de plataformas digitales institucionales",
        ],
      },
      {
        heading: "Tus derechos",
        items: [
          "Acceder a todos tus datos personales que la institución almacena",
          "Solicitar la rectificación de datos incorrectos",
          "Solicitar la eliminación de datos no necesarios",
          "Revocar consentimientos otorgados (salvo obligaciones legales)",
        ],
      },
    ],
    contact: "Oficina de Privacidad — privacidad@umv.demo.cl",
    schedule: "Consultas por correo únicamente",
    code: "DPO-UMV-001",
  },
  "buenas-practicas": {
    title: "Guía de Buenas Prácticas Académicas",
    category: "Académico",
    description:
      "Normas de convivencia, integridad académica y uso responsable de recursos institucionales.",
    sections: [
      {
        heading: "Integridad académica",
        items: [
          "Todo trabajo entregado debe ser de autoría propia",
          "Cita correctamente todas las fuentes consultadas (APA o norma indicada por el docente)",
          "El uso de IA generativa en evaluaciones requiere declaración explícita",
          "El plagio —total o parcial— implica nota 1.0 y proceso disciplinario",
        ],
      },
      {
        heading: "Uso de recursos institucionales",
        items: [
          "Equipos, laboratorios y salas son de uso exclusivo académico",
          "Devuelve los materiales prestados en los plazos establecidos",
          "Reporta fallas o daños en los equipos a Mesa de Ayuda TI",
        ],
      },
    ],
    contact: "Secretaría Académica — secretaria.academica@umv.demo.cl",
    schedule: "Disponible en línea y en Registro Académico",
  },
  "transporte": {
    title: "Transporte y Acceso al Campus",
    category: "Administrativo",
    description:
      "Cómo llegar a cada sede en metro, Transantiago y bicicleta. Ciclovías y estacionamientos disponibles.",
    sections: [
      {
        heading: "Cómo llegar",
        items: [
          "Metro: Línea 2, Estación Universidad de Santiago (15 min caminando)",
          "Bus: Líneas 301, 405 y 512 — parada frente al acceso principal",
          "Bicicleta: Ciclovía habilitada en calle principal, cicletero gratuito en Edificio A",
          "Auto: estacionamiento para estudiantes en Sector Sur (costo: $3.000/día)",
        ],
      },
    ],
    contact: "Administración Campus — campus@umv.demo.cl",
    schedule: "Información 24/7 en el portal",
  },
  "casino": {
    title: "Casino Universitario — Menú y Horarios",
    category: "Administrativo",
    description:
      "Consulta el menú semanal, horarios de atención y beneficios de alimentación para estudiantes becados.",
    sections: [
      {
        heading: "Horarios",
        items: [
          "Desayuno: 8:00 – 10:00 h",
          "Almuerzo: 12:00 – 15:00 h",
          "Colación: 17:30 – 19:00 h (lunes a jueves)",
        ],
      },
      {
        heading: "Precios",
        items: [
          "Almuerzo estándar: $3.200 (con postre y bebida)",
          "Estudiantes con beneficio JUNAEB: $0 (hasta 200 cupos diarios)",
          "Menú vegetariano disponible todos los días",
        ],
      },
    ],
    contact: "Casino UMV — casino@umv.demo.cl",
    schedule: "Lunes a viernes — ver horarios arriba",
  },
  "vida-universitaria": {
    title: "Vida Universitaria y Cultura",
    category: "Bienestar",
    description:
      "Agrupaciones estudiantiles, centros de alumnos, actividades culturales y deportivas disponibles.",
    sections: [
      {
        heading: "Organizaciones estudiantiles",
        items: [
          "Federación de Estudiantes UMV (FEUMV)",
          "Centros de alumnos por carrera (más de 15 centros activos)",
          "Más de 30 clubes: música, teatro, debate, robótica y más",
        ],
      },
      {
        heading: "Actividades culturales",
        items: [
          "Ciclo de cine gratuito — viernes 18:00 h, Sala Multiuso",
          "Talleres de música y arte cada semestre",
          "Semana de la Diversidad (octubre)",
          "Festival de la Primavera (noviembre)",
        ],
      },
    ],
    contact: "Coordinación Estudiantil — estudiantes@umv.demo.cl",
    schedule: "Consulta el calendario en el portal institucional",
  },
  "innovacion-emprendimiento": {
    title: "Centro de Innovación y Emprendimiento",
    category: "Académico",
    description:
      "Programas de apoyo a proyectos estudiantiles, talleres de emprendimiento y red de mentores.",
    sections: [
      {
        heading: "Programas disponibles",
        items: [
          "Laboratorio de prototipado y fabricación digital (impresión 3D, corte láser)",
          "Talleres de Design Thinking y metodologías ágiles",
          "Pitch Lab — prepara tu proyecto para financiamiento",
          "Red de mentores empresariales y alumni UMV",
        ],
      },
    ],
    contact: "Centro de Innovación — innovacion@umv.demo.cl",
    schedule: "Lunes a viernes, 10:00 – 20:00 h",
  },
  "fotocopias": {
    title: "Fotocopias e Impresión en el Campus",
    category: "Administrativo",
    description:
      "Ubicación de los centros de fotocopiado, precios y modalidad de pago disponibles para estudiantes.",
    sections: [
      {
        heading: "Puntos de impresión",
        items: [
          "Centro de Fotocopias A — Edificio A, Subterráneo",
          "Centro de Fotocopias B — frente a Biblioteca, Edificio D",
          "Impresión desde USB o correo electrónico",
        ],
      },
      {
        heading: "Precios",
        items: [
          "Fotocopia B/N: $20 por hoja",
          "Impresión B/N: $30 por hoja",
          "Impresión a color: $120 por hoja",
          "Anillado: $800 – $1.500 según tamaño",
        ],
      },
    ],
    contact: "Administración — fotocopias@umv.demo.cl",
    schedule: "Lunes a viernes, 8:30 – 19:30 h",
  },
  "movilidad-internacional": {
    title: "Movilidad Estudiantil Internacional",
    category: "Académico",
    description:
      "Programas de intercambio, doble titulación y pasantías en universidades extranjeras asociadas.",
    sections: [
      {
        heading: "Convocatorias",
        items: [
          "Intercambio semestral (primer y segundo semestre)",
          "Postulación: marzo para el segundo semestre — agosto para el primer semestre",
          "Destinos disponibles: España, México, Colombia, Argentina, Brasil",
          "Requisito mínimo: promedio acumulado 5.5 y 60% de avance curricular",
        ],
      },
    ],
    contact: "Relaciones Internacionales — internacional@umv.demo.cl",
    schedule: "Lunes a viernes, 10:00 – 16:00 h",
    code: "INT-UMV-2025",
  },
  "tutorias-idiomas": {
    title: "Tutorías de Inglés y Lenguaje",
    category: "Académico",
    description:
      "Refuerzo en comprensión lectora, redacción académica e inglés para estudiantes de todos los niveles.",
    sections: [
      {
        heading: "Sesiones disponibles",
        items: [
          "Inglés básico e intermedio: lunes y miércoles 16:00 h",
          "Redacción académica y APA: martes 15:00 h",
          "Comprensión lectora: jueves 16:30 h",
          "Sesiones individuales: agenda en tutorias.umv.demo.cl",
        ],
      },
    ],
    contact: "Coordinación de Tutorías — tutorias@umv.demo.cl",
    schedule: "Lunes a viernes, 14:00 – 19:00 h",
  },
  "beneficio-alimentacion": {
    title: "Beneficio de Alimentación Estudiantil (JUNAEB)",
    category: "Financiero",
    description:
      "Información sobre el beneficio de casino JUNAEB, requisitos y cómo hacer válido el beneficio.",
    sections: [
      {
        heading: "Cómo activarlo",
        items: [
          "El beneficio se asigna automáticamente si cumpliste requisitos JUNAEB",
          "Confirma tu asignación en bienestar.umv.demo.cl/junaeb",
          "Presenta tu TNE al momento de pagar en el casino",
          "El beneficio cubre un almuerzo diario de lunes a viernes",
        ],
      },
    ],
    contact: "Bienestar Estudiantil — bienestar@umv.demo.cl",
    schedule: "Consultas en bienestar, Edificio C",
  },
  "direcciones-carrera": {
    title: "Dirección de Carrera — Contacto y Horarios",
    category: "Administrativo",
    description:
      "Datos de contacto de la dirección de tu carrera, horarios de atención y consultas académicas.",
    sections: [
      {
        heading: "Cómo contactar a tu carrera",
        items: [
          "Busca el correo de tu Dirección de Carrera en portal.umv.demo.cl > Mi Carrera",
          "Agenda de atención disponible en el mismo portal",
          "Consultas urgentes: dirígete a Registro Académico, Edificio A Piso 1",
        ],
      },
    ],
    contact: "Registro Académico — registro@umv.demo.cl",
    schedule: "Lunes a viernes, 9:00 – 14:00 h",
  },
  "seguridad-campus": {
    title: "Seguridad y Prevención en el Campus",
    category: "Administrativo",
    description:
      "Protocolos de seguridad, contactos de vigilancia y procedimientos ante situaciones de riesgo.",
    sections: [
      {
        heading: "Contactos de seguridad",
        items: [
          "Guardia de acceso principal: +56 2 2345 6799",
          "Emergencias médicas: 131 (SAMU)",
          "Bomberos: 132",
          "Carabineros: 133",
        ],
      },
      {
        heading: "Acceso al campus",
        items: [
          "Se requiere mostrar carnet estudiantil o TNE al ingresar",
          "Visitantes deben registrarse en el acceso principal",
          "Estacionamiento de bicicletas: Edificio A, acceso lateral",
        ],
      },
    ],
    contact: "Seguridad Campus — seguridad@umv.demo.cl",
    schedule: "Guardia 24/7",
  },
  "centros-alumnos": {
    title: "Centros de Alumnos y Organizaciones Estudiantiles",
    category: "Bienestar",
    description:
      "Lista de centros de alumnos por facultad, federación estudiantil y cómo participar en la vida estudiantil.",
    sections: [
      {
        heading: "Cómo participar",
        items: [
          "Contacta al Centro de Alumnos de tu carrera en el portal institucional",
          "Participa en las elecciones de representantes estudiantiles (cada año)",
          "Postula a cargos de representación en los consejos de facultad",
        ],
      },
    ],
    contact: "Coordinación Estudiantil — estudiantes@umv.demo.cl",
    schedule: "Lunes a viernes, 10:00 – 18:00 h",
  },
  "mapa-campus": {
    title: "Mapa del Campus UMV",
    category: "Administrativo",
    description:
      "Plano de referencia del campus con la ubicación de edificios, servicios y zonas principales.",
    sections: [
      {
        heading: "Edificios principales",
        items: [
          "Edificio A — Rectoría, Registro Académico y aulas (Pisos 1–4)",
          "Edificio B — Laboratorios de computación y Mesa de Ayuda TI (Pisos 1–3)",
          "Edificio C — Bienestar estudiantil, enfermería y psicología (Pisos 1–2)",
          "Edificio D — Biblioteca Central y salas de estudio (Pisos 1–3)",
          "Edificio E — Aulas de clases y laboratorios especializados (Pisos 1–4)",
          "Edificio F — Casino universitario y cafeterías",
        ],
      },
      {
        heading: "Servicios y puntos clave",
        items: [
          "Acceso principal — calle Av. Universitaria 1500",
          "Estacionamiento de bicicletas — costado Edificio A",
          "Cancha deportiva y multicancha — Sector Norte del campus",
          "Patio Central — punto de encuentro y zona de seguridad Edificios A y B",
          "Estacionamiento Norte — zona de seguridad Edificio C",
        ],
      },
      {
        heading: "Cómo orientarse",
        items: [
          "Los edificios están identificados con letras en los accesos",
          "Las salas siguen el formato: Letra del edificio + Piso + Número (ej: B201)",
          "Los baños están en todos los pisos de cada edificio",
          "El casino y cafeterías están en Edificio F y en Edificios A, C y D",
        ],
      },
    ],
    contact: "Administración Campus — campus@umv.demo.cl",
    schedule: "Campus abierto: lunes a viernes 7:30 – 22:00 h, sábado 8:00 – 15:00 h",
    code: "MAPA-CAMPUS-UMV",
  },
  "ubicacion-salas": {
    title: "Guía de Ubicación de Salas y Edificios",
    category: "Administrativo",
    description:
      "Cómo leer los códigos de sala, identificar edificios y llegar a tiempo a tus clases.",
    sections: [
      {
        heading: "Nomenclatura de salas",
        items: [
          "Formato: [Letra edificio][Piso][Número de sala] — ejemplo: B201 = Edificio B, Piso 2, Sala 1",
          "Aulas estándar: capacidad de 30 a 45 personas",
          "Salas de seminario (prefijo S): capacidad de 15 a 20 personas",
          "Laboratorios (prefijo LAB): acceso con carnet, reserva previa requerida",
          "Auditorio Central (AUD): eventos y charlas institucionales",
        ],
      },
      {
        heading: "Edificios por área académica",
        items: [
          "Edificio A — Administración y humanidades",
          "Edificio B — Informática, tecnología y laboratorios TI",
          "Edificio C — Salud, bienestar y ciencias sociales",
          "Edificio D — Biblioteca y salas de estudio grupales",
          "Edificio E — Ingeniería, ciencias exactas y laboratorios especializados",
        ],
      },
      {
        heading: "Recomendaciones para no perderte",
        items: [
          "Consulta tu horario en el Portal Académico antes de cada semana",
          "Las salas asignadas a tu carrera están en el Portal bajo 'Mi Horario'",
          "Llega 5 minutos antes para ubicar la sala si es la primera vez",
          "El personal en Registro Académico (Edificio A) puede orientarte sin cita previa",
        ],
      },
    ],
    contact: "Registro Académico — registro@umv.demo.cl",
    schedule: "Lunes a viernes, 9:00 – 14:00 h",
    code: "SALAS-UMV-2025",
  },
  "campus-virtual": {
    title: "Campus Virtual — Plataforma de Aprendizaje",
    category: "Digital",
    description:
      "Accede a materiales de estudio, tareas, foros y comunicaciones de tus cursos en la plataforma virtual.",
    sections: [
      {
        heading: "Cómo acceder",
        items: [
          "Ingresa a campus.umv.demo.cl con tu correo institucional",
          "Verás automáticamente los cursos en que estás inscrito",
          "La plataforma funciona en computador, tablet y smartphone",
          "Disponible las 24 horas, los 7 días de la semana",
        ],
      },
      {
        heading: "Funciones principales",
        items: [
          "Descarga de materiales de estudio (presentaciones, guías, bibliografía)",
          "Entrega de tareas y trabajos en línea",
          "Foros de discusión por asignatura",
          "Avisos y comunicaciones de cada docente",
          "Revisión de notas de evaluaciones en línea",
        ],
      },
      {
        heading: "Acceso a biblioteca digital",
        items: [
          "Desde el campus virtual puedes acceder a bases de datos académicas",
          "EBSCO, ScienceDirect y JSTOR disponibles con tu cuenta institucional",
          "Repositorio UMV con tesis y memorias de egresados",
          "Capacitaciones de uso de biblioteca: miércoles 11:00 h en Biblioteca (Sala 2)",
        ],
      },
    ],
    contact: "Soporte LMS — ti@umv.demo.cl",
    schedule: "Plataforma 24/7 — Soporte técnico: lunes a viernes 8:30 – 18:00 h",
    code: "CV-UMV-2025",
  },
  "reglamento-laboratorios": {
    title: "Reglamento de Uso de Laboratorios",
    category: "Académico",
    description:
      "Normas de uso, horarios de disponibilidad y procedimientos de reserva de laboratorios.",
    sections: [
      {
        heading: "Normas de uso",
        items: [
          "Ingreso solo con carnet estudiantil vigente",
          "Prohibido ingresar alimentos y bebidas",
          "Reportar cualquier falla inmediatamente al encargado",
          "El tiempo máximo de uso sin reserva es 2 horas continuas",
        ],
      },
      {
        heading: "Reservas",
        items: [
          "Reserva de laboratorio grupal (mínimo 5 personas): labs.umv.demo.cl",
          "Uso libre sujeto a disponibilidad (sin reserva previa)",
        ],
      },
    ],
    contact: "Coordinación de Labs — labs@umv.demo.cl",
    schedule: "Lunes a viernes, 8:00 – 21:00 h — Sábado, 9:00 – 14:00 h",
  },
};

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = PAGES[slug];
  return {
    title: page?.title ?? "Recurso institucional",
  };
}

export default async function DemoResourcePage({ params }: Props) {
  const { slug } = await params;
  const page = PAGES[slug];

  if (!page) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-2xl space-y-8 py-2">
      {/* Back link */}
      <Link
        href="/resources"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-primary"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Volver al centro de información
      </Link>

      {/* Header */}
      <div className="space-y-3">
        <span className="inline-block rounded-full bg-accent px-3 py-0.5 text-xs font-medium text-primary">
          {page.category}
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
          {page.title}
        </h1>
        <p className="text-base leading-relaxed text-text-secondary">
          {page.description}
        </p>
      </div>

      {/* Content sections */}
      <div className="space-y-6">
        {page.sections.map((section) => (
          <div
            key={section.heading}
            className="rounded-xl border border-border bg-surface p-5"
          >
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-secondary">
              {section.heading}
            </h2>
            <ul className="space-y-2">
              {section.items.map((item, i) => (
                <li
                  key={i}
                  className="flex gap-2 text-sm leading-relaxed text-text-primary"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Reference info */}
      {(page.contact || page.schedule || page.code) && (
        <div className="rounded-xl border border-border bg-muted p-5">
          <h2 className="mb-3 text-sm font-semibold text-text-primary">
            Información de referencia
          </h2>
          <dl className="space-y-2 text-sm">
            {page.contact && (
              <div className="flex gap-2">
                <dt className="shrink-0 font-medium text-text-secondary">Contacto:</dt>
                <dd className="text-text-primary">{page.contact}</dd>
              </div>
            )}
            {page.schedule && (
              <div className="flex gap-2">
                <dt className="shrink-0 font-medium text-text-secondary">Horario:</dt>
                <dd className="text-text-primary">{page.schedule}</dd>
              </div>
            )}
            {page.code && (
              <div className="flex gap-2">
                <dt className="shrink-0 font-medium text-text-secondary">Código trámite:</dt>
                <dd className="font-mono text-text-primary">{page.code}</dd>
              </div>
            )}
          </dl>
        </div>
      )}

      {/* Demo notice */}
      <p className="text-center text-xs text-text-secondary">
        Contenido de demostración para validación del MVP — no representa información oficial.
      </p>
    </main>
  );
}
