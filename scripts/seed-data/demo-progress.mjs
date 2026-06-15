// Distribución del progreso de onboarding:
//   60% completado (72 usuarios): 6/6 pasos completados
//   25% parcial (30 usuarios): entre 1 y 5 pasos completados
//   15% sin iniciar (18 usuarios): sin registros de progreso
//
// Los progressId son deterministas para que el seed sea idempotente.

const ALL_STEPS = ["step-001", "step-002", "step-003", "step-004", "step-005", "step-006"];

function stepsForPartialUser(userIndex) {
  // Varía cuántos pasos tiene cada usuario parcial (1 a 5)
  const count = (userIndex % 5) + 1;
  return ALL_STEPS.slice(0, count);
}

export function buildDemoProgress(users, now = Date.now()) {
  const records = [];
  const day = 24 * 60 * 60 * 1000;

  // Usuarios 0–71 → completados (60%)
  for (let i = 0; i < 72; i++) {
    const user = users[i];
    const baseDate = user.createdAt instanceof Date ? user.createdAt.getTime() : now - 30 * day;
    ALL_STEPS.forEach((stepId, stepIndex) => {
      const completedAt = new Date(baseDate + (stepIndex + 1) * day);
      records.push({
        id: `progress-${user.uid}-${stepId}`,
        userId: user.uid,
        institutionId: "inst-demo-001",
        stepId,
        status: "completed",
        completedAt,
        createdAt: completedAt,
      });
    });
  }

  // Usuarios 72–101 → parcial (25%)
  for (let i = 72; i < 102; i++) {
    const user = users[i];
    const baseDate = user.createdAt instanceof Date ? user.createdAt.getTime() : now - 15 * day;
    const steps = stepsForPartialUser(i);
    steps.forEach((stepId, stepIndex) => {
      const completedAt = new Date(baseDate + (stepIndex + 1) * day);
      records.push({
        id: `progress-${user.uid}-${stepId}`,
        userId: user.uid,
        institutionId: "inst-demo-001",
        stepId,
        status: "completed",
        completedAt,
        createdAt: completedAt,
      });
    });
  }

  // Usuarios 102–119 → sin iniciar (15%): no se generan registros de progreso

  return records;
}
