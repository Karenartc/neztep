import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { usePwaInstall } from "../use-pwa-install";

function makeInstallEvent(outcome: "accepted" | "dismissed" = "accepted") {
  const event = Object.assign(new Event("beforeinstallprompt"), {
    prompt: vi.fn().mockResolvedValue(undefined),
    userChoice: Promise.resolve({ outcome }),
  });
  return event;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("usePwaInstall — estado inicial", () => {
  it("canInstall es false antes de recibir beforeinstallprompt", () => {
    const { result } = renderHook(() => usePwaInstall());
    expect(result.current.canInstall).toBe(false);
  });

  it("status empieza en idle", () => {
    const { result } = renderHook(() => usePwaInstall());
    expect(result.current.status).toBe("idle");
  });

  it("install() no hace nada si no hay prompt", async () => {
    const { result } = renderHook(() => usePwaInstall());
    await act(() => result.current.install());
    expect(result.current.status).toBe("idle");
  });
});

describe("usePwaInstall — con beforeinstallprompt", () => {
  it("canInstall es true después del evento beforeinstallprompt", () => {
    const { result } = renderHook(() => usePwaInstall());
    const event = makeInstallEvent();

    act(() => {
      window.dispatchEvent(event);
    });

    expect(result.current.canInstall).toBe(true);
  });

  it("install() llama a prompt.prompt()", async () => {
    const { result } = renderHook(() => usePwaInstall());
    const event = makeInstallEvent("accepted");

    act(() => {
      window.dispatchEvent(event);
    });

    await act(() => result.current.install());

    expect(event.prompt).toHaveBeenCalledOnce();
  });

  it("status pasa a installed cuando el usuario acepta", async () => {
    const { result } = renderHook(() => usePwaInstall());
    const event = makeInstallEvent("accepted");

    act(() => {
      window.dispatchEvent(event);
    });

    await act(() => result.current.install());

    expect(result.current.status).toBe("installed");
  });

  it("status pasa a dismissed cuando el usuario cancela", async () => {
    const { result } = renderHook(() => usePwaInstall());
    const event = makeInstallEvent("dismissed");

    act(() => {
      window.dispatchEvent(event);
    });

    await act(() => result.current.install());

    expect(result.current.status).toBe("dismissed");
  });

  it("canInstall es false después de llamar a install()", async () => {
    const { result } = renderHook(() => usePwaInstall());
    const event = makeInstallEvent("accepted");

    act(() => {
      window.dispatchEvent(event);
    });

    await act(() => result.current.install());

    expect(result.current.canInstall).toBe(false);
  });
});
