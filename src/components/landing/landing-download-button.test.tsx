import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { LandingDownloadButton } from "./landing-download-button";
import * as pwaHook from "@/hooks/use-pwa-install";

function mockHook(overrides: Partial<pwaHook.UsePwaInstallReturn>) {
  vi.spyOn(pwaHook, "usePwaInstall").mockReturnValue({
    canInstall: false,
    install: vi.fn(),
    status: "idle",
    ...overrides,
  });
}

describe("LandingDownloadButton", () => {
  it("muestra el texto 'Descargar app' por defecto", () => {
    mockHook({});
    render(<LandingDownloadButton />);
    expect(screen.getByRole("button", { name: /descargar app/i })).toBeInTheDocument();
  });

  it("llama a install() cuando canInstall es true", async () => {
    const install = vi.fn().mockResolvedValue(undefined);
    mockHook({ canInstall: true, install });
    render(<LandingDownloadButton />);

    await userEvent.click(screen.getByRole("button"));

    expect(install).toHaveBeenCalledOnce();
  });

  it("muestra ayuda contextual cuando canInstall es false", async () => {
    mockHook({ canInstall: false });
    render(<LandingDownloadButton />);

    await userEvent.click(screen.getByRole("button"));

    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("muestra 'Neztep instalada correctamente' cuando status es installed", () => {
    mockHook({ status: "installed" });
    render(<LandingDownloadButton />);
    expect(screen.getByRole("button", { name: /neztep instalada correctamente/i })).toBeInTheDocument();
  });

  it("el botón queda deshabilitado cuando status es installed", () => {
    mockHook({ status: "installed" });
    render(<LandingDownloadButton />);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("muestra 'Instalando...' durante la instalación", () => {
    mockHook({ status: "installing" });
    render(<LandingDownloadButton />);
    expect(screen.getByRole("button", { name: /instalando/i })).toBeInTheDocument();
  });
});
