// 15 solicitudes de soporte para inst-demo-001
export function getSupportRequests(userUids = [], now = Date.now()) {
  const day = 24 * 60 * 60 * 1000;

  const samples = [
    {
      subject: "No puedo acceder al portal académico",
      message: "Intento ingresar con mi RUT y contraseña pero el sistema dice que las credenciales son incorrectas. Ya verifiqué que estén bien escritas.",
      category: "ti",
      priority: "high",
      status: "resolved",
      daysAgo: 25,
    },
    {
      subject: "Mi correo institucional no llega al destino",
      message: "Envío correos a mis docentes desde mi cuenta institucional pero me dicen que no les llegan. El correo funciona para recibir mensajes.",
      category: "ti",
      priority: "medium",
      status: "resolved",
      daysAgo: 20,
    },
    {
      subject: "Error al inscribir asignatura — sistema no guarda",
      message: "Al intentar inscribir el ramo de Cálculo I el portal muestra un error y no graba la inscripción. Intenté en distintos navegadores.",
      category: "academico",
      priority: "high",
      status: "in_progress",
      daysAgo: 3,
    },
    {
      subject: "¿Cuándo se publica el horario del segundo semestre?",
      message: "Necesito saber con anticipación el horario para coordinar con mi trabajo de media jornada.",
      category: "academico",
      priority: "low",
      status: "resolved",
      daysAgo: 18,
    },
    {
      subject: "Solicitud de certificado de alumno regular no procesada",
      message: "Solicité el certificado hace 7 días hábiles y aún no está disponible en el portal. Lo necesito urgente para trámite bancario.",
      category: "administrativo",
      priority: "high",
      status: "resolved",
      daysAgo: 12,
    },
    {
      subject: "No aparezco como alumno regular en el sistema",
      message: "Pagué la matrícula pero el sistema sigue mostrando mi estado como 'no matriculado'. Adjunto comprobante de pago.",
      category: "administrativo",
      priority: "high",
      status: "resolved",
      daysAgo: 30,
    },
    {
      subject: "Postulación a beca de vulnerabilidad no registrada",
      message: "Completé el formulario de postulación a la Beca de Vulnerabilidad Socioeconómica pero no aparece en mi estado de postulaciones.",
      category: "beneficios",
      priority: "medium",
      status: "in_progress",
      daysAgo: 5,
    },
    {
      subject: "WiFi del campus no funciona en Edificio C",
      message: "La red UMV-Estudiantes no da conexión en ningún punto del Edificio C. El resto del campus parece funcionar bien.",
      category: "ti",
      priority: "medium",
      status: "resolved",
      daysAgo: 14,
    },
    {
      subject: "Computador del laboratorio B-201 sin funcionar",
      message: "El equipo número 12 del Laboratorio B-201 no enciende. Hay varios estudiantes que no pueden trabajar.",
      category: "ti",
      priority: "medium",
      status: "resolved",
      daysAgo: 8,
    },
    {
      subject: "Problema con inscripción — ramo aparece como 'cupo lleno' pero hay vacantes",
      message: "El ramo de Inglés Básico aparece como sin cupos pero vi que hay estudiantes que sí pudieron inscribirlo hoy.",
      category: "academico",
      priority: "medium",
      status: "open",
      daysAgo: 1,
    },
    {
      subject: "¿Cómo solicito el cambio de carrera?",
      message: "Quiero trasladarme de Ingeniería Civil Industrial a Ingeniería en Informática. No sé cuál es el procedimiento.",
      category: "academico",
      priority: "low",
      status: "resolved",
      daysAgo: 22,
    },
    {
      subject: "Acceso a bases de datos académicas desde casa no funciona",
      message: "Cuando intento entrar a las bases de datos de la biblioteca desde fuera del campus, me pide usuario y contraseña pero no acepta las institucionales.",
      category: "ti",
      priority: "medium",
      status: "resolved",
      daysAgo: 16,
    },
    {
      subject: "Mi nota de examen no coincide con la publicada",
      message: "La nota publicada en el portal es 4.5 pero en mi prueba corregida aparece 5.2. Necesito que revisen.",
      category: "academico",
      priority: "high",
      status: "open",
      daysAgo: 2,
    },
    {
      subject: "Problema al descargar recibo de arancel",
      message: "Al intentar descargar el comprobante de pago del arancel desde el portal, el archivo se descarga pero viene vacío.",
      category: "ti",
      priority: "low",
      status: "resolved",
      daysAgo: 10,
    },
    {
      subject: "Solicitud de convalidación sin respuesta",
      message: "Envié todos los documentos para convalidar dos asignaturas hace 6 semanas y aún no tengo respuesta de la dirección de carrera.",
      category: "academico",
      priority: "medium",
      status: "in_progress",
      daysAgo: 4,
    },
  ];

  return samples.map((s, idx) => {
    const uid = userUids[idx % Math.max(userUids.length, 1)] ?? `demo-user-${String((idx % 40) + 1).padStart(3, "0")}`;
    const createdAt = new Date(now - s.daysAgo * day);
    const updatedAt = s.status === "open" ? createdAt : new Date(createdAt.getTime() + (s.daysAgo > 5 ? 2 : 1) * day);
    return {
      id: `support-${String(idx + 1).padStart(3, "0")}`,
      institutionId: "inst-demo-001",
      userId: uid,
      subject: s.subject,
      message: s.message,
      category: s.category,
      priority: s.priority,
      status: s.status,
      createdAt,
      updatedAt,
    };
  });
}
