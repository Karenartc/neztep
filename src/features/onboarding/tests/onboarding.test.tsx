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
  it("renders static copy and calls onStart", async () => {
    const onStart = vi.fn();
    render(<OnboardingWelcome onStart={onStart} />);

    expect(screen.getByText(/Bienvenido a Neztep/i)).toBeInTheDocument();
    expect(screen.getByText(/10 minutos/i)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Comenzar recorrido/i }));
    expect(onStart).toHaveBeenCalledOnce();
  });
});

describe("OnboardingModuleIntro", () => {
  it("renders the current module", () => {
    render(<OnboardingModuleIntro module={mockModule} totalModules={6} onStart={vi.fn()} />);

    expect(screen.getByText(/Conoce tu instit/i)).toBeInTheDocument();
    expect(screen.getByText(/Antes de comenzar tus clases/i)).toBeInTheDocument();
    expect(screen.getByText(/Mision institucional y valores/i)).toBeInTheDocument();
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
    expect(screen.getByText(/Mision y valores institucionales/i)).toBeInTheDocument();
    expect(screen.getByText(/Carnet digital estudiantil/i)).toBeInTheDocument();
  });

  it("marks items using Firestore-based item ids", async () => {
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
    await userEvent.click(screen.getByRole("button", { name: /Marcar como revisado/i }));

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

    expect(screen.getByRole("button", { name: /Finalizar módulo/i })).not.toBeDisabled();
  });
});

describe("OnboardingCompletion", () => {
  it("renders the completion state", () => {
    render(
      <OnboardingCompletion
        moduleName="Conoce tu institucion"
        closingMessage={mockModule.closingMessage}
        onContinue={vi.fn()}
      />,
    );

    expect(screen.getByText(/Excelente/i)).toBeInTheDocument();
    expect(screen.getByText(/Conoce tu instit/i)).toBeInTheDocument();
  });
});

describe("NextModuleUnlocked", () => {
  it("renders the next module", () => {
    render(
      <NextModuleUnlocked
        module={ONBOARDING_MODULES[1]}
        totalModules={6}
        onStart={vi.fn()}
      />,
    );

    expect(screen.getByText(/Descubre tus plataformas/i)).toBeInTheDocument();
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
