"use client";

import { useCallback, useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export type PwaInstallStatus = "idle" | "installing" | "installed" | "dismissed";

export interface UsePwaInstallReturn {
  canInstall: boolean;
  install: () => Promise<void>;
  status: PwaInstallStatus;
}

export function usePwaInstall(): UsePwaInstallReturn {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [status, setStatus] = useState<PwaInstallStatus>("idle");

  useEffect(() => {
    function handleBeforeInstallPrompt(e: Event) {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const install = useCallback(async () => {
    if (!prompt) return;
    setStatus("installing");
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    setPrompt(null);
    setStatus(outcome === "accepted" ? "installed" : "dismissed");
  }, [prompt]);

  return { canInstall: prompt !== null, install, status };
}
