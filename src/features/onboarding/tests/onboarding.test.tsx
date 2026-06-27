import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { OnboardingWelcome } from "../components/OnboardingWelcome";
import { OnboardingModuleIntro } from "../components/OnboardingModuleIntro";
import { OnboardingExploration } from "../components/OnboardingExploration";
import { OnboardingCompletion } from "../components/OnboardingCompletion";
import { NextModuleUnlocked } from "../components/NextModuleUnlocked";
import { OnboardingProgressSummary } from "../components/OnboardingProgressSummary";
import { OnboardingNav } from "../components/OnboardingNav";
import { ONBOARDING_MODULES } from "../data/onboarding-mock";
import type { ExplorationItem, OnboardingModule } from "../types/onboarding-flow";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...rest
  }: {
    children: React.ReactNode;
    href: string;
    target?: string;
    rel?: string;
  }) => <a href={href} {...rest}>{children}</a>,
}));

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

const mockModule = ONBOARDING_MODULES[0];
const mockModuleAllSeen = {
  ...mockModule,
  items: mockModule.items.map((item) => ({ ...item, seen: true })),
};

describe("OnboardingNav", () => {
  it("renders module titles and progress", () => {
    render(
      <OnboardingNav
        modules={ONBOARDING_MODULES}
        completedCount={1}
        currentModuleIndex={0}
      />,
    );

    expect(screen.getByText(/Conoce tu instit/i)).toBeInTheDocument();
    expect(screen.getByText(/Ya estas listo/i)).toBeInTheDocument();
    expect(screen.getByText("1 de 6 completados")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });
});

describe("OnboardingWelcome", () => {
  it("renders welcome copy and calls onStart when user has no progress", async () => {
    const onStart = vi.fn();
    render(<OnboardingWelcome onStart={onStart} />);

    expect(screen.getByText(/Bienvenido a tu ruta de inicio universitaria/i)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Comenzar mi ruta/i }));
    expect(onStart).toHaveBeenCalledOnce();
  });

  it("shows returning copy and progress when user has completed steps", () => {
    render(
      <OnboardingWelcome
        onStart={vi.fn()}
        completedCount={2}
        totalModules={6}
        nextModuleTitle="Entiende tus procesos"
      />,
    );

    expect(screen.getByText(/Continúa tu ruta universitaria/i)).toBeInTheDocument();
    expect(screen.getByText(/Has completado 2 de 6 actividades/i)).toBeInTheDocument();
    expect(screen.getByText(/Entiende tus procesos/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Continuar con mi ruta/i })).toBeInTheDocument();
  });

  it("shows progress bar when totalModules > 0", () => {
    render(
      <OnboardingWelcome onStart={vi.fn()} completedCount={1} totalModules={4} />,
    );

    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });
});

describe("OnboardingModuleIntro", () => {
  it("renders the current module with mission language", () => {
    render(<OnboardingModuleIntro module={mockModule} totalModules={6} onStart={vi.fn()} />);

    expect(screen.getByText(/Conoce tu instit/i)).toBeInTheDocument();
    expect(screen.getByText(/Antes de comenzar tus clases/i)).toBeInTheDocument();
    expect(screen.getByText(/Credencial estudiantil/i)).toBeInTheDocument();
    expect(screen.getByText(/Tu próxima misión/i)).toBeInTheDocument();
  });

  it("shows benefit section when module has benefit", () => {
    render(<OnboardingModuleIntro module={mockModule} totalModules={6} onStart={vi.fn()} />);

    expect(screen.getByText(/Por qué importa/i)).toBeInTheDocument();
  });

  it("shows completed label when module is already done", () => {
    const completedModule = { ...mockModule, status: "completed" as const };
    render(<OnboardingModuleIntro module={completedModule} totalModules={6} onStart={vi.fn()} />);

    expect(screen.getByText(/Ya completaste este paso/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Revisar actividad/i })).toBeInTheDocument();
  });

  it("shows updated resource label text", () => {
    const moduleWithResource = { ...mockModule, resourceUrl: "/demo-resource/induccion" };
    render(<OnboardingModuleIntro module={moduleWithResource} totalModules={6} onStart={vi.fn()} />);

    expect(screen.getByRole("link", { name: /Abrir recurso de apoyo/i })).toHaveAttribute("target", "_blank");
  });
});

describe("OnboardingExploration", () => {
  it("renders visual items from the module template", () => {
    render(
      <OnboardingExploration
        module={mockModule}
        totalModules={6}
        exploredCount={0}
        onSeen={vi.fn()}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    expect(screen.getByText(/Carta de bienvenida del rector/i)).toBeInTheDocument();
    expect(screen.getByText(/Credencial estudiantil/i)).toBeInTheDocument();
    expect(screen.getByText(/Programa de induccion/i)).toBeInTheDocument();
  });

  it("marks items using correct item ids", async () => {
    const onSeen = vi.fn();
    render(
      <OnboardingExploration
        module={mockModule}
        totalModules={6}
        exploredCount={0}
        onSeen={onSeen}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    await userEvent.click(
      screen.getByRole("button", { name: /Carta de bienvenida del rector/i }),
    );
    await userEvent.click(screen.getByRole("button", { name: /Ya lo revisé/i }));

    expect(onSeen).toHaveBeenCalledWith("welcome-letter");
  });

  it("enables completion once all items are explored", () => {
    render(
      <OnboardingExploration
        module={mockModuleAllSeen}
        totalModules={6}
        exploredCount={3}
        onSeen={vi.fn()}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: /Marcar módulo como completado/i })).not.toBeDisabled();
  });

  it("disables completion button when not all items explored", () => {
    render(
      <OnboardingExploration
        module={mockModule}
        totalModules={6}
        exploredCount={0}
        onSeen={vi.fn()}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: /Marcar módulo como completado/i })).toBeDisabled();
    expect(screen.getByText(/Revisa todos los contenidos de este módulo/i)).toBeInTheDocument();
  });

  it("shows updated resource link label", () => {
    const moduleWithResource = { ...mockModule, resourceUrl: "/demo-resource/induccion" };
    render(
      <OnboardingExploration
        module={moduleWithResource}
        totalModules={6}
        exploredCount={0}
        onSeen={vi.fn()}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    expect(screen.getByRole("link", { name: /Abrir recurso de apoyo/i })).toBeInTheDocument();
  });

  it("shows whatToDo steps when present in item", async () => {
    const itemWithDetails: ExplorationItem = {
      id: "test-item",
      title: "Sistema académico",
      description: "Portal para revisar notas.",
      type: "info",
      seen: false,
      whatToDo: ["Ingresa al portal.", "Revisa tu horario."],
      whyItMatters: "Organiza tu vida universitaria.",
    };
    const richModule: OnboardingModule = {
      ...mockModule,
      items: [itemWithDetails],
    };

    render(
      <OnboardingExploration
        module={richModule}
        totalModules={6}
        exploredCount={0}
        onSeen={vi.fn()}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: /Sistema académico/i }));

    expect(screen.getByText(/Qué debes hacer/i)).toBeInTheDocument();
    expect(screen.getByText(/Ingresa al portal/i)).toBeInTheDocument();
    expect(screen.getByText(/Por qué importa/i)).toBeInTheDocument();
    expect(screen.getByText(/Organiza tu vida universitaria/i)).toBeInTheDocument();
  });

  it("shows resource slug link inside card when present", async () => {
    const itemWithSlug: ExplorationItem = {
      id: "test-item",
      title: "Correo institucional",
      description: "Canal oficial de comunicación.",
      type: "document",
      seen: false,
      resourceSlug: "correo-institucional",
    };
    const richModule: OnboardingModule = {
      ...mockModule,
      items: [itemWithSlug],
    };

    render(
      <OnboardingExploration
        module={richModule}
        totalModules={6}
        exploredCount={0}
        onSeen={vi.fn()}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: /Correo institucional/i }));

    const resourceLinks = screen.getAllByRole("link", { name: /Abrir recurso de apoyo/i });
    const cardLink = resourceLinks.find(
      (el) => el.getAttribute("href") === "/demo-resource/correo-institucional",
    );
    expect(cardLink).toBeTruthy();
    expect(cardLink).toHaveAttribute("target", "_blank");
  });

  it("shows Revisado badge and not Ya lo revisé when item is seen", async () => {
    const seenItem: ExplorationItem = {
      id: "test-item",
      title: "Carta de bienvenida",
      description: "Mensaje de bienvenida.",
      type: "info",
      seen: true,
    };
    const moduleWithSeen: OnboardingModule = {
      ...mockModule,
      items: [seenItem],
    };

    render(
      <OnboardingExploration
        module={moduleWithSeen}
        totalModules={6}
        exploredCount={1}
        onSeen={vi.fn()}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    expect(screen.getByText("Revisado")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Ya lo revisé/i })).not.toBeInTheDocument();
  });
});

describe("OnboardingCompletion", () => {
  it("renders the completion state with new copy", () => {
    render(
      <OnboardingCompletion
        moduleName="Conoce tu institucion"
        closingMessage={mockModule.closingMessage}
        onContinue={vi.fn()}
      />,
    );

    expect(screen.getByText(/Excelente trabajo/i)).toBeInTheDocument();
    expect(screen.getByText(/Conoce tu instit/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Continuar con mi ruta/i })).toBeInTheDocument();
  });

  it("shows next module recommendation when provided", () => {
    render(
      <OnboardingCompletion
        moduleName="Conoce tu institucion"
        closingMessage={mockModule.closingMessage}
        completedCount={1}
        totalModules={6}
        nextModuleName="Descubre tus plataformas"
        onContinue={vi.fn()}
      />,
    );

    expect(screen.getByText(/Siguiente recomendación/i)).toBeInTheDocument();
    expect(screen.getByText(/Descubre tus plataformas/i)).toBeInTheDocument();
    expect(screen.getByText(/Has completado 1 de 6 actividades/i)).toBeInTheDocument();
  });
});

describe("NextModuleUnlocked", () => {
  it("renders the next module with mission CTA", () => {
    render(
      <NextModuleUnlocked
        module={ONBOARDING_MODULES[1]}
        totalModules={6}
        onStart={vi.fn()}
      />,
    );

    expect(screen.getByText(/Descubre tus plataformas/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Continuar con mi ruta/i })).toBeInTheDocument();
  });
});

describe("OnboardingProgressSummary", () => {
  it("renders overall progress", () => {
    render(<OnboardingProgressSummary completedCount={1} totalModules={6} />);

    expect(screen.getByText("Tu progreso general")).toBeInTheDocument();
    expect(screen.getByText(/1 de 6.*completados/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ir a mi ruta/i })).toBeInTheDocument();
  });
});

// ─── flow-state: fallback controlado cuando step.contents está vacío ──────────

describe("OnboardingExploration — sin contents en Firestore", () => {
  const emptyModule: OnboardingModule = {
    ...ONBOARDING_MODULES[0],
    items: [
      {
        id: "step-001:sin-contenido",
        title: "Contenidos en preparación",
        description: "Este módulo aún no tiene contenidos configurados.",
        type: "info",
        seen: false,
      },
    ],
    preview: [],
  };

  it("muestra el mensaje placeholder cuando items viene del fallback controlado", () => {
    render(
      <OnboardingExploration
        module={emptyModule}
        totalModules={6}
        exploredCount={0}
        onSeen={vi.fn()}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />,
    );
    expect(screen.getByText(/Contenidos en preparación/i)).toBeInTheDocument();
    expect(screen.getByText(/Este módulo aún no tiene contenidos configurados/i)).toBeInTheDocument();
  });

  it("no muestra títulos de cards del mock visual cuando contents está vacío", () => {
    render(
      <OnboardingExploration
        module={emptyModule}
        totalModules={6}
        exploredCount={0}
        onSeen={vi.fn()}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />,
    );
    // These are mock content titles that must NOT appear when Firestore has no contents
    expect(screen.queryByText(/Carta de bienvenida del rector/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Misión y valores institucionales/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Carnet digital estudiantil/i)).not.toBeInTheDocument();
  });

  it("permite completar el módulo después de marcar el placeholder como revisado", async () => {
    const onComplete = vi.fn();
    render(
      <OnboardingExploration
        module={{ ...emptyModule, items: [{ ...emptyModule.items[0], seen: true }] }}
        totalModules={6}
        exploredCount={1}
        onSeen={vi.fn()}
        onComplete={onComplete}
        onBack={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: /Marcar módulo como completado/i })).not.toBeDisabled();
  });
});
