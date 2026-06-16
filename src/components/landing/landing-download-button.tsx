"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { usePwaInstall } from "@/hooks/use-pwa-install";

function getInstallHint(): string {
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad/.test(ua)) return "Pulsa Compartir → Añadir a pantalla de inicio.";
  if (/android/.test(ua)) return "Abre el menú del navegador y selecciona Instalar aplicación.";
  return "Busca el icono de instalación en la barra de direcciones.";
}

export function LandingDownloadButton() {
  const { canInstall, install, status } = usePwaInstall();
  const [hint, setHint] = useState<string | null>(null);

  async function handleClick() {
    if (canInstall) {
      await install();
    } else {
      setHint(getInstallHint());
    }
  }

  const label =
    status === "installing"
      ? "Instalando..."
      : status === "installed"
        ? "Neztep instalada correctamente"
        : "Descargar app";

  const isDisabled = status === "installing" || status === "installed";

  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={handleClick}
        disabled={isDisabled}
        aria-label={label}
        className="flex w-fit items-center gap-3 rounded-xl bg-text-primary px-5 py-3 text-white transition-colors hover:bg-[#1e293b] disabled:cursor-not-allowed disabled:opacity-70"
      >
        <Download aria-hidden="true" className="h-5 w-5" />
        <span className="text-[16px] font-bold">{label}</span>
      </button>

      {hint && status !== "installed" && (
        <p className="max-w-xs text-sm text-text-secondary" role="status">
          {hint}
        </p>
      )}
    </div>
  );
}
