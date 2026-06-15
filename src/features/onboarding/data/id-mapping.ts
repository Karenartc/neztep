/**
 * Mapping entre los IDs del mock data de UI y los IDs reales en Firestore.
 * Esto permite mantener la UI con su contenido visual actual mientras se usan
 * los IDs reales de Firestore para persistencia.
 */
export const MOCK_TO_FIRESTORE_ID: Record<string, string> = {
  institucion: "step-001",
  plataformas: "step-002",
  procesos: "step-003",
  campus: "step-004",
  apoyo: "step-005",
  perfil: "step-006",
};

export const FIRESTORE_TO_MOCK_ID: Record<string, string> = Object.entries(
  MOCK_TO_FIRESTORE_ID
).reduce(
  (acc, [mock, firestore]) => {
    acc[firestore] = mock;
    return acc;
  },
  {} as Record<string, string>
);

/**
 * Convierte un ID de mock data al ID real de Firestore.
 */
export function toFirestoreId(mockId: string): string {
  return MOCK_TO_FIRESTORE_ID[mockId] ?? mockId;
}

/**
 * Convierte un ID real de Firestore al ID del mock data.
 */
export function toMockId(firestoreId: string): string {
  return FIRESTORE_TO_MOCK_ID[firestoreId] ?? firestoreId;
}
