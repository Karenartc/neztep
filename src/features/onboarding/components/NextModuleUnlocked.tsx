import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { OnboardingModule } from "../types/onboarding-flow";

interface NextModuleUnlockedProps {
  module: OnboardingModule;
  totalModules: number;
  onStart: () => void;
}

export function NextModuleUnlocked({
  module,
  totalModules,
  onStart,
}: NextModuleUnlockedProps) {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-2">
        <span className="inline-flex h-2 w-2 rounded-full bg-success" aria-hidden="true" />
        <span className="text-sm font-semibold text-success">
          Siguiente actividad desbloqueada
        </span>
      </div>

      <div className="space-y-2">
        <span className="inline-block rounded-full bg-accent px-3 py-0.5 text-xs font-medium text-primary">
          Actividad {module.order} de {totalModules}
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
          {module.title}
        </h1>
        <p className="text-base text-text-secondary leading-relaxed">
          {module.description}
        </p>
      </div>

      <div className="flex items-center gap-3 text-sm text-text-secondary">
        <Clock aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span>Duración estimada: {module.duration}</span>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-semibold text-text-primary">En esta actividad descubrirás:</p>
        <ul className="space-y-2">
          {module.preview.map((item) => (
            <li key={item} className="flex items-start gap-3 text-sm text-text-secondary">
              <CheckCircle2
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-success"
              />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <Button size="lg" className="w-full gap-2 sm:w-auto" onClick={onStart}>
          Continuar con mi ruta
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
