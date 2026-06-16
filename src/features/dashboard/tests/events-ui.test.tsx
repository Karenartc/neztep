import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { CalendarModal } from "../components/CalendarModal";
import { EventsClientPage } from "../components/EventsClientPage";
import type { UpcomingEvent } from "../types";

// ─── Mocks globales ───────────────────────────────────────────────────────────

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({
    children,
    open,
  }: {
    children: React.ReactNode;
    open?: boolean;
    onOpenChange?: (v: boolean) => void;
  }) => (open ? <div data-testid="dialog">{children}</div> : null),
  DialogContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DialogHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DialogTitle: ({ children }: { children: React.ReactNode }) => <h2>{children}</h2>,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Produce una fecha en el mes actual sin riesgo de desfase de zona horaria
function thisMonthIso(day: number, hour = 10): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), day, hour, 0, 0).toISOString();
}

function makeUpcomingEvent(id: string, day: number, title = "Evento"): UpcomingEvent {
  const iso = thisMonthIso(day);
  const d = new Date(iso);
  return {
    id,
    title,
    date: d.toLocaleDateString("es-CL", { day: "numeric", month: "short" }),
    time: d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false }),
    category: "event",
    eventType: "",
    status: "upcoming",
    isoDate: iso,
  };
}

const DEMO_API_EVENTS = [
  {
    id: "ev-1",
    title: "Bienvenida institucional",
    description: "Acto de bienvenida para nuevos estudiantes.",
    location: "Aula Magna",
    startDate: thisMonthIso(20),
    endDate: null,
  },
  {
    id: "ev-2",
    title: "Taller de campus virtual",
    description: "Aprende a usar el LMS.",
    location: "Sala 101",
    startDate: thisMonthIso(22),
    endDate: null,
  },
];

function mockFetch(events = DEMO_API_EVENTS, ok = true) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok,
      json: () => Promise.resolve({ events }),
    }),
  );
}

// ─── EventsClientPage — botón Ver en calendario ───────────────────────────────

describe("EventsClientPage — botón Ver en calendario", () => {
  beforeEach(() => mockFetch());
  afterEach(() => vi.unstubAllGlobals());

  it("muestra el botón 'Ver en calendario' al cargar eventos", async () => {
    render(<EventsClientPage />);
    expect(
      await screen.findByRole("button", { name: /ver en calendario/i }),
    ).toBeInTheDocument();
  });

  it("no muestra el botón mientras carga", async () => {
    render(<EventsClientPage />);
    expect(screen.queryByRole("button", { name: /ver en calendario/i })).not.toBeInTheDocument();
    // flush pending async state to avoid act() warnings
    await screen.findByRole("button", { name: /ver en calendario/i });
  });

  it("no muestra el botón cuando no hay eventos", async () => {
    vi.unstubAllGlobals();
    mockFetch([]);
    render(<EventsClientPage />);
    // Esperar a que se resuelva la carga
    await waitFor(() => {
      expect(screen.queryByRole("button", { name: /ver en calendario/i })).not.toBeInTheDocument();
    });
  });

  it("al hacer click, abre el CalendarModal", async () => {
    const user = userEvent.setup();
    render(<EventsClientPage />);
    const btn = await screen.findByRole("button", { name: /ver en calendario/i });
    await user.click(btn);
    expect(screen.getByTestId("dialog")).toBeInTheDocument();
  });

  it("el CalendarModal recibe todos los eventos — no solo 3", async () => {
    vi.unstubAllGlobals();
    // 5 eventos este mes
    const manyEvents = Array.from({ length: 5 }, (_, i) => ({
      id: `ev-${i}`,
      title: `Evento ${i + 1}`,
      startDate: thisMonthIso(i + 10),
      endDate: null,
    }));
    mockFetch(manyEvents);

    const user = userEvent.setup();
    render(<EventsClientPage />);
    await screen.findByRole("button", { name: /ver en calendario/i });
    await user.click(screen.getByRole("button", { name: /ver en calendario/i }));

    // El dialog se abre — el CalendarModal recibe los 5 eventos
    expect(screen.getByTestId("dialog")).toBeInTheDocument();
    // El panel del calendario debe indicar los 5 eventos (o más) este mes
    expect(await screen.findByText(/5 eventos este mes/i)).toBeInTheDocument();
  });
});

// ─── CalendarModal — sin día seleccionado ─────────────────────────────────────

describe("CalendarModal — sin día seleccionado", () => {
  const events = [makeUpcomingEvent("e1", 15, "Charla"), makeUpcomingEvent("e2", 20, "Taller")];

  it("muestra el conteo de eventos del mes", () => {
    render(<CalendarModal open events={events} onClose={vi.fn()} />);
    expect(screen.getByText(/2 eventos este mes/i)).toBeInTheDocument();
  });

  it("muestra el hint 'Selecciona un día con eventos para ver el detalle.'", () => {
    render(<CalendarModal open events={events} onClose={vi.fn()} />);
    expect(
      screen.getByText(/selecciona un día con eventos para ver el detalle/i),
    ).toBeInTheDocument();
  });

  it("no muestra el botón 'Volver al mes completo' inicialmente", () => {
    render(<CalendarModal open events={events} onClose={vi.fn()} />);
    expect(
      screen.queryByRole("button", { name: /volver al mes completo/i }),
    ).not.toBeInTheDocument();
  });

  it("muestra 'Sin eventos este mes' cuando no hay eventos en el mes", () => {
    render(<CalendarModal open events={[]} onClose={vi.fn()} />);
    expect(screen.getByText(/sin eventos este mes/i)).toBeInTheDocument();
    expect(screen.getByText(/no hay eventos programados para este mes/i)).toBeInTheDocument();
  });

  it("no renderiza el dialog cuando open=false", () => {
    render(<CalendarModal open={false} events={events} onClose={vi.fn()} />);
    expect(screen.queryByTestId("dialog")).not.toBeInTheDocument();
  });
});

// ─── CalendarModal — con día seleccionado ────────────────────────────────────

describe("CalendarModal — con día seleccionado", () => {
  // Usar día 15 garantiza que el botón existe en cualquier mes
  const day15 = makeUpcomingEvent("e1", 15, "Bienvenida");
  const day15b = makeUpcomingEvent("e2", 15, "Taller virtual");
  const day20 = makeUpcomingEvent("e3", 20, "Feria de beneficios");

  it("muestra 'Volver al mes completo' al hacer click en un día con eventos", async () => {
    const user = userEvent.setup();
    render(<CalendarModal open events={[day15]} onClose={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /15/ }));
    expect(
      screen.getByRole("button", { name: /volver al mes completo/i }),
    ).toBeInTheDocument();
  });

  it("muestra el título del día seleccionado", async () => {
    const user = userEvent.setup();
    render(<CalendarModal open events={[day15]} onClose={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /15/ }));
    expect(screen.getByText(/15 de/i)).toBeInTheDocument();
  });

  it("muestra el evento del día seleccionado en el panel", async () => {
    const user = userEvent.setup();
    render(<CalendarModal open events={[day15]} onClose={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /15/ }));
    expect(screen.getByText("Bienvenida")).toBeInTheDocument();
  });

  it("muestra todos los eventos del día cuando hay varios", async () => {
    const user = userEvent.setup();
    render(<CalendarModal open events={[day15, day15b, day20]} onClose={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /15/ }));
    expect(screen.getByText("Bienvenida")).toBeInTheDocument();
    expect(screen.getByText("Taller virtual")).toBeInTheDocument();
    // Evento del día 20 no debe aparecer en el panel
    expect(screen.queryByText("Feria de beneficios")).not.toBeInTheDocument();
  });

  it("'Volver al mes completo' limpia la selección y muestra el hint", async () => {
    const user = userEvent.setup();
    render(<CalendarModal open events={[day15]} onClose={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /15/ }));
    expect(screen.getByText("Bienvenida")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /volver al mes completo/i }));
    expect(
      screen.getByText(/selecciona un día con eventos para ver el detalle/i),
    ).toBeInTheDocument();
    expect(screen.queryByText("Bienvenida")).not.toBeInTheDocument();
  });

  it("el badge del día muestra la cantidad cuando hay múltiples eventos", () => {
    render(<CalendarModal open events={[day15, day15b]} onClose={vi.fn()} />);
    // El botón del día 15 tiene aria-label "15: 2 eventos"
    expect(screen.getByRole("button", { name: /2 eventos/i })).toBeInTheDocument();
  });

  it("al volver al mes completo, desaparece el botón 'Volver'", async () => {
    const user = userEvent.setup();
    render(<CalendarModal open events={[day15]} onClose={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /15/ }));
    await user.click(screen.getByRole("button", { name: /volver al mes completo/i }));
    expect(
      screen.queryByRole("button", { name: /volver al mes completo/i }),
    ).not.toBeInTheDocument();
  });
});
