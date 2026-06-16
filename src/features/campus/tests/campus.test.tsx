import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { CampusClientPage } from "../components/CampusClientPage";
import { BuildingDetail } from "../components/BuildingDetail";
import { BuildingsList } from "../components/BuildingsList";
import { CampusMap } from "../components/CampusMap";
import {
  FILTER_CHIPS,
  MOCK_BUILDING_DETAILS,
  MOCK_POINTS_OF_INTEREST,
} from "../data/campus-mock";
import type { PointOfInterest } from "../types";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
  }: {
    children: React.ReactNode;
    href: string;
  }) => <a href={href}>{children}</a>,
}));

vi.mock("next/image", () => ({
  default: ({ alt, ...props }: { alt: string; [k: string]: unknown }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} {...(props as React.ImgHTMLAttributes<HTMLImageElement>)} />
  ),
}));

// ─── Fetch mock helpers ───────────────────────────────────────────────────────

const MOCK_API_POINTS = [
  {
    id: "poi-001",
    name: "Edificio Central",
    description: "Secretaría y servicios académicos.",
    category: "administrativo",
    building: "Edificio A",
    floor: 1,
    mapX: 30,
    mapY: 50,
    isActive: true,
  },
  {
    id: "poi-002",
    name: "Biblioteca",
    description: "Salas de estudio y recursos digitales.",
    category: "academico",
    building: "Edificio B",
    floor: 1,
    mapX: 55,
    mapY: 40,
    isActive: true,
  },
  {
    id: "poi-003",
    name: "Bienestar",
    description: "Apoyo psicológico y orientación estudiantil.",
    category: "bienestar",
    building: "Edificio C",
    floor: 1,
    mapX: 45,
    mapY: 30,
    isActive: true,
  },
];

function mockCampusFetch() {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ points: MOCK_API_POINTS }),
    }),
  );
}

// ─── CampusClientPage ────────────────────────────────────────────────────────

describe("CampusClientPage", () => {
  beforeEach(() => mockCampusFetch());
  afterEach(() => vi.unstubAllGlobals());

  it("renderiza el título Campus", () => {
    render(<CampusClientPage />);
    expect(screen.getByRole("heading", { name: /campus/i })).toBeInTheDocument();
  });

  it("renderiza el buscador", () => {
    render(<CampusClientPage />);
    expect(
      screen.getByRole("searchbox", { name: /buscar en el campus/i }),
    ).toBeInTheDocument();
  });

  it("renderiza el label 'Explorar por categoría' sobre los filtros", () => {
    render(<CampusClientPage />);
    expect(screen.getByText(/explorar por categoría/i)).toBeInTheDocument();
  });

  it("renderiza filtros de categoría con chip Todos activo por defecto", () => {
    render(<CampusClientPage />);
    const group = screen.getByRole("group", { name: /filtrar por categoría/i });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^todos$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^académico$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^bienestar$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^salud$/i })).toBeInTheDocument();
  });

  it("renderiza lista de puntos de interés en la columna izquierda", async () => {
    render(<CampusClientPage />);
    expect(
      await screen.findByRole("region", { name: /puntos de interés/i }),
    ).toBeInTheDocument();
  });

  it("renderiza el mapa del campus en la columna central", async () => {
    render(<CampusClientPage />);
    expect(
      await screen.findByRole("region", { name: /mapa del campus/i }),
    ).toBeInTheDocument();
  });

  it("renderiza el panel contextual Descubre tu campus", () => {
    render(<CampusClientPage />);
    expect(screen.getByText(/descubre tu campus/i)).toBeInTheDocument();
  });

  it("renderiza el detalle del punto seleccionado por defecto", async () => {
    render(<CampusClientPage />);
    const matches = await screen.findAllByText("Edificio Central");
    expect(matches.length).toBeGreaterThanOrEqual(2);
  });

  // ── Exclusiones MVP ──────────────────────────────────────────────────────

  it("no renderiza botón Vista admin", () => {
    render(<CampusClientPage />);
    expect(screen.queryByText(/vista admin/i)).not.toBeInTheDocument();
  });

  it("no renderiza Lugares más utilizados", () => {
    render(<CampusClientPage />);
    expect(screen.queryByText(/lugares más utilizados/i)).not.toBeInTheDocument();
  });

  it("no renderiza QR", () => {
    render(<CampusClientPage />);
    expect(screen.queryByText(/\bqr\b/i)).not.toBeInTheDocument();
  });

  it("no renderiza tiempo caminando", () => {
    render(<CampusClientPage />);
    expect(screen.queryByText(/caminando/i)).not.toBeInTheDocument();
  });

  it("no renderiza Ver ubicación", () => {
    render(<CampusClientPage />);
    expect(screen.queryByRole("button", { name: /ver ubicación/i })).not.toBeInTheDocument();
  });

  it("no renderiza Cómo llegar", () => {
    render(<CampusClientPage />);
    expect(screen.queryByText(/cómo llegar/i)).not.toBeInTheDocument();
  });
});

// ─── BuildingsList ────────────────────────────────────────────────────────────

describe("BuildingsList", () => {
  it("renderiza lista de puntos de interés", () => {
    render(
      <BuildingsList
        points={MOCK_POINTS_OF_INTEREST}
        selectedPointId={MOCK_POINTS_OF_INTEREST[0].pointId}
        onSelectPoint={() => undefined}
      />,
    );
    expect(screen.getByRole("region", { name: /puntos de interés/i })).toBeInTheDocument();
    expect(screen.getByText("Edificio Central")).toBeInTheDocument();
    expect(screen.getByText("Biblioteca")).toBeInTheDocument();
    expect(screen.getByText("Laboratorios")).toBeInTheDocument();
    expect(screen.getByText("Patio Central")).toBeInTheDocument();
    expect(screen.getByText("Bienestar")).toBeInTheDocument();
  });

  it("renderiza letras identificadoras de edificio", () => {
    render(
      <BuildingsList
        points={MOCK_POINTS_OF_INTEREST}
        selectedPointId={MOCK_POINTS_OF_INTEREST[0].pointId}
        onSelectPoint={() => undefined}
      />,
    );
    // "Edificio A" → "A", "Edificio B" → "B", etc.
    ["A", "B", "C"].forEach((letter) => {
      expect(screen.getAllByText(letter).length).toBeGreaterThan(0);
    });
  });
});

// ─── CampusMap ───────────────────────────────────────────────────────────────

describe("CampusMap", () => {
  it("renderiza el mapa del campus con imagen de fondo", () => {
    render(
      <CampusMap
        points={MOCK_POINTS_OF_INTEREST}
        selectedPointId={MOCK_POINTS_OF_INTEREST[0].pointId}
        onSelectPoint={() => undefined}
      />,
    );
    expect(screen.getByRole("region", { name: /mapa del campus/i })).toBeInTheDocument();
    expect(screen.getByAltText(/plano del campus/i)).toBeInTheDocument();
  });

  it("renderiza marcadores para cada POI", () => {
    render(
      <CampusMap
        points={MOCK_POINTS_OF_INTEREST}
        selectedPointId={MOCK_POINTS_OF_INTEREST[0].pointId}
        onSelectPoint={() => undefined}
      />,
    );
    expect(screen.getByRole("button", { name: /ver edificio central/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /ver biblioteca/i })).toBeInTheDocument();
  });

  it("dimea marcadores fuera del filtro cuando visiblePointIds está activo", () => {
    const visibleSet = new Set(["poi-edcentral"]);
    render(
      <CampusMap
        points={MOCK_POINTS_OF_INTEREST}
        selectedPointId="poi-edcentral"
        onSelectPoint={() => undefined}
        visiblePointIds={visibleSet}
      />,
    );
    const visible = screen.getByRole("button", { name: /ver edificio central/i });
    const dimmed = screen.getByRole("button", { name: /ver biblioteca/i });
    // El marcador visible tiene opacidad plena; el dimmed tiene opacity:0.25
    expect(visible.style.opacity).not.toBe("0.25");
    expect(dimmed.style.opacity).toBe("0.25");
  });

  it("no renderiza marker si el POI no tiene mapX o mapY", () => {
    const pointsConCoords: PointOfInterest[] = [
      MOCK_POINTS_OF_INTEREST[0],
      { ...MOCK_POINTS_OF_INTEREST[1], mapX: undefined, mapY: undefined },
    ];
    render(
      <CampusMap
        points={pointsConCoords}
        selectedPointId={MOCK_POINTS_OF_INTEREST[0].pointId}
        onSelectPoint={() => undefined}
      />,
    );
    expect(screen.getByRole("button", { name: /ver edificio central/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /ver biblioteca/i })).not.toBeInTheDocument();
  });

  it("posiciona el marker usando las coordenadas del POI", () => {
    const point: PointOfInterest = { ...MOCK_POINTS_OF_INTEREST[0], mapX: 42, mapY: 37 };
    const { container } = render(
      <CampusMap
        points={[point]}
        selectedPointId={point.pointId}
        onSelectPoint={() => undefined}
      />,
    );
    const wrapper = container.querySelector<HTMLElement>('[style*="left: 42%"]');
    expect(wrapper).toBeTruthy();
    expect(wrapper?.style.top).toBe("37%");
  });

  it("cambia posición del marker si cambian las coordenadas del POI", () => {
    const pointA: PointOfInterest = { ...MOCK_POINTS_OF_INTEREST[0], mapX: 10, mapY: 20 };
    const pointB: PointOfInterest = { ...MOCK_POINTS_OF_INTEREST[0], mapX: 70, mapY: 80 };

    const { container, rerender } = render(
      <CampusMap
        points={[pointA]}
        selectedPointId={pointA.pointId}
        onSelectPoint={() => undefined}
      />,
    );
    expect(container.querySelector('[style*="left: 10%"]')).toBeTruthy();

    rerender(
      <CampusMap
        points={[pointB]}
        selectedPointId={pointB.pointId}
        onSelectPoint={() => undefined}
      />,
    );
    expect(container.querySelector('[style*="left: 70%"]')).toBeTruthy();
    expect(container.querySelector('[style*="left: 10%"]')).toBeFalsy();
  });
});

// ─── BuildingDetail ───────────────────────────────────────────────────────────

describe("BuildingDetail", () => {
  const detail = MOCK_BUILDING_DETAILS[0]; // Edificio Central

  it("renderiza detalle del punto de interés seleccionado", () => {
    render(<BuildingDetail detail={detail} />);
    expect(
      screen.getByRole("region", { name: /detalle: edificio central/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Edificio Central")).toBeInTheDocument();
  });

  it("renderiza descripción del punto", () => {
    render(<BuildingDetail detail={detail} />);
    expect(
      screen.getByText(/atención académica, oficinas administrativas/i),
    ).toBeInTheDocument();
  });

  it("renderiza horario", () => {
    render(<BuildingDetail detail={detail} />);
    expect(screen.getByText(/lunes a viernes/i)).toBeInTheDocument();
    expect(screen.getByText(/08:00/i)).toBeInTheDocument();
  });

  it("renderiza ubicación del edificio", () => {
    render(<BuildingDetail detail={detail} />);
    expect(screen.getByText(/edificio a/i)).toBeInTheDocument();
  });

  // ── Elementos eliminados del MVP ─────────────────────────────────────────

  it("no renderiza tiempo estimado caminando", () => {
    render(<BuildingDetail detail={detail} />);
    expect(screen.queryByText(/caminando/i)).not.toBeInTheDocument();
  });

  it("no renderiza CTA Ver ubicación", () => {
    render(<BuildingDetail detail={detail} />);
    expect(
      screen.queryByRole("button", { name: /ver ubicación/i }),
    ).not.toBeInTheDocument();
  });
});

// ─── FILTER_CHIPS (datos mock) ────────────────────────────────────────────────

describe("FILTER_CHIPS", () => {
  it("contiene las 7 categorías institucionales", () => {
    const labels = FILTER_CHIPS.map((c) => c.label);
    expect(labels).toContain("Académico");
    expect(labels).toContain("Administrativo");
    expect(labels).toContain("Servicios");
    expect(labels).toContain("Bienestar");
    expect(labels).toContain("Salud");
    expect(labels).toContain("Deportes");
    expect(labels).toContain("Campus");
  });
});

// ─── Prioridad de coordenadas (integración vía CampusClientPage) ──────────────

describe("CampusClientPage — prioridad de coordenadas", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("usa mapX/mapY del API cuando son válidos", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            points: [
              {
                id: "poi-001",
                name: "Punto Calibrado",
                category: "academico",
                mapX: 42,
                mapY: 37,
              },
            ],
          }),
      }),
    );
    const { container } = render(<CampusClientPage />);
    await screen.findByRole("button", { name: /ver punto calibrado/i });
    const wrapper = container.querySelector<HTMLElement>('[style*="left: 42%"]');
    expect(wrapper).toBeTruthy();
    expect(wrapper?.style.top).toBe("37%");
  });

  it("no renderiza marker en el mapa si el POI carece de coordenadas", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            points: [
              {
                id: "poi-sin-coord",
                name: "Sin Coordenadas",
                category: "academico",
              },
            ],
          }),
      }),
    );
    render(<CampusClientPage />);
    // Espera a que el estado de carga termine; el POI no tendrá marker
    await vi.waitFor(() => {
      expect(
        screen.queryByRole("button", { name: /ver sin coordenadas/i }),
      ).not.toBeInTheDocument();
    });
  });
});
