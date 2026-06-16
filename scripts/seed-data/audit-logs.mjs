// 30 registros de auditoría para inst-demo-001
export function getAuditLogs(userUids = [], adminUid = "admin-demo-001", now = Date.now()) {
  const day = 24 * 60 * 60 * 1000;
  const hour = 60 * 60 * 1000;

  function uid(i) {
    return userUids[i % Math.max(userUids.length, 1)] ?? `demo-user-${String((i % 40) + 1).padStart(3, "0")}`;
  }

  return [
    { id: "log-001", action: "user.register", entity: "users", entityId: uid(0), performedBy: uid(0), details: "Registro de nuevo estudiante", daysAgo: 42, hoursAgo: 9 },
    { id: "log-002", action: "user.register", entity: "users", entityId: uid(1), performedBy: uid(1), details: "Registro de nuevo estudiante", daysAgo: 41, hoursAgo: 10 },
    { id: "log-003", action: "user.register", entity: "users", entityId: uid(2), performedBy: uid(2), details: "Registro de nuevo estudiante", daysAgo: 40, hoursAgo: 8 },
    { id: "log-004", action: "onboarding.step_completed", entity: "userProgress", entityId: `${uid(0)}-step-001`, performedBy: uid(0), details: "Paso completado: Bienvenida institucional", daysAgo: 41, hoursAgo: 11 },
    { id: "log-005", action: "onboarding.step_completed", entity: "userProgress", entityId: `${uid(1)}-step-001`, performedBy: uid(1), details: "Paso completado: Bienvenida institucional", daysAgo: 40, hoursAgo: 12 },
    { id: "log-006", action: "onboarding.step_completed", entity: "userProgress", entityId: `${uid(0)}-step-002`, performedBy: uid(0), details: "Paso completado: Activa tu correo institucional", daysAgo: 40, hoursAgo: 14 },
    { id: "log-007", action: "support.request_created", entity: "supportRequests", entityId: "support-001", performedBy: uid(5), details: "Nueva solicitud de soporte: acceso portal académico", daysAgo: 25, hoursAgo: 9 },
    { id: "log-008", action: "support.request_resolved", entity: "supportRequests", entityId: "support-001", performedBy: adminUid, details: "Solicitud resuelta por administrador", daysAgo: 23, hoursAgo: 16 },
    { id: "log-009", action: "content.viewed", entity: "institutionalContent", entityId: "content-007", performedBy: uid(10), details: "Recurso consultado: Becas y Ayuda Estudiantil", daysAgo: 20, hoursAgo: 10 },
    { id: "log-010", action: "content.viewed", entity: "institutionalContent", entityId: "content-001", performedBy: uid(11), details: "Recurso consultado: Calendario Académico 2025", daysAgo: 19, hoursAgo: 9 },
    { id: "log-011", action: "user.login", entity: "users", entityId: uid(3), performedBy: uid(3), details: "Inicio de sesión exitoso", daysAgo: 18, hoursAgo: 8 },
    { id: "log-012", action: "user.login", entity: "users", entityId: uid(4), performedBy: uid(4), details: "Inicio de sesión exitoso", daysAgo: 17, hoursAgo: 11 },
    { id: "log-013", action: "onboarding.step_completed", entity: "userProgress", entityId: `${uid(3)}-step-003`, performedBy: uid(3), details: "Paso completado: Ingresa al portal académico", daysAgo: 17, hoursAgo: 13 },
    { id: "log-014", action: "admin.stats_viewed", entity: "admin", entityId: "inst-demo-001", performedBy: adminUid, details: "Panel de estadísticas consultado por administrador", daysAgo: 15, hoursAgo: 9 },
    { id: "log-015", action: "support.request_created", entity: "supportRequests", entityId: "support-005", performedBy: uid(20), details: "Nueva solicitud: certificado de alumno regular", daysAgo: 12, hoursAgo: 14 },
    { id: "log-016", action: "support.request_resolved", entity: "supportRequests", entityId: "support-005", performedBy: adminUid, details: "Solicitud de certificado procesada", daysAgo: 10, hoursAgo: 10 },
    { id: "log-017", action: "user.register", entity: "users", entityId: uid(30), performedBy: uid(30), details: "Registro de nuevo estudiante", daysAgo: 10, hoursAgo: 9 },
    { id: "log-018", action: "onboarding.step_completed", entity: "userProgress", entityId: `${uid(30)}-step-001`, performedBy: uid(30), details: "Paso completado: Bienvenida institucional", daysAgo: 9, hoursAgo: 11 },
    { id: "log-019", action: "onboarding.step_completed", entity: "userProgress", entityId: `${uid(30)}-step-002`, performedBy: uid(30), details: "Paso completado: Activa tu correo institucional", daysAgo: 8, hoursAgo: 15 },
    { id: "log-020", action: "chatbot.query", entity: "faqChatbot", entityId: "faq-024", performedBy: uid(15), details: "Consulta al chatbot: apoyo psicológico", daysAgo: 7, hoursAgo: 10 },
    { id: "log-021", action: "chatbot.query", entity: "faqChatbot", entityId: "faq-011", performedBy: uid(16), details: "Consulta al chatbot: biblioteca", daysAgo: 7, hoursAgo: 12 },
    { id: "log-022", action: "support.request_created", entity: "supportRequests", entityId: "support-010", performedBy: uid(25), details: "Nueva solicitud: cupos ramo", daysAgo: 1, hoursAgo: 8 },
    { id: "log-023", action: "user.login", entity: "users", entityId: uid(50), performedBy: uid(50), details: "Inicio de sesión exitoso", daysAgo: 5, hoursAgo: 9 },
    { id: "log-024", action: "onboarding.completed", entity: "userProgress", entityId: uid(5), performedBy: uid(5), details: "Onboarding completo: todos los pasos finalizados", daysAgo: 6, hoursAgo: 14 },
    { id: "log-025", action: "onboarding.completed", entity: "userProgress", entityId: uid(6), performedBy: uid(6), details: "Onboarding completo: todos los pasos finalizados", daysAgo: 5, hoursAgo: 16 },
    { id: "log-026", action: "admin.users_viewed", entity: "admin", entityId: "inst-demo-001", performedBy: adminUid, details: "Lista de usuarios consultada por administrador", daysAgo: 4, hoursAgo: 10 },
    { id: "log-027", action: "content.viewed", entity: "institutionalContent", entityId: "content-008", performedBy: uid(35), details: "Recurso consultado: TNE", daysAgo: 3, hoursAgo: 11 },
    { id: "log-028", action: "support.request_created", entity: "supportRequests", entityId: "support-013", performedBy: uid(40), details: "Nueva solicitud: nota de examen incorrecta", daysAgo: 2, hoursAgo: 9 },
    { id: "log-029", action: "user.login", entity: "users", entityId: uid(70), performedBy: uid(70), details: "Inicio de sesión exitoso", daysAgo: 1, hoursAgo: 8 },
    { id: "log-030", action: "admin.stats_viewed", entity: "admin", entityId: "inst-demo-001", performedBy: adminUid, details: "Panel de estadísticas consultado por administrador", daysAgo: 0, hoursAgo: 2 },
  ].map((log) => {
    const createdAt = new Date(now - log.daysAgo * day - log.hoursAgo * hour);
    const { daysAgo: _daysAgo, hoursAgo: _hoursAgo, ...rest } = log;
    return { ...rest, institutionId: "inst-demo-001", createdAt };
  });
}
