import { ArrowRight, CheckCircle2, ChevronRight, Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OnboardingWelcomeProps {
  onStart: () => void;
  completedCount?: number;
  totalModules?: number;
  nextModuleTitle?: string;
}

export function OnboardingWelcome({
  onStart,
  completedCount = 0,
  totalModules = 0,
  nextModuleTitle,
}: OnboardingWelcomeProps) {
  const hasProgress = totalModules > 0;
  const percent = hasProgress ? Math.floor((completedCount / totalModules) * 100) : 0;
  const allDone = hasProgress && completedCount === totalModules;
  const isReturning = completedCount > 0;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent">
        <Sparkles aria-hidden="true" className="h-7 w-7 text-primary" />
      </div>

      <div className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-text-primary">
          {isReturning ? "Continúa tu ruta universitaria" : "Bienvenido a tu ruta de inicio universitaria"}
        </h1>
        <p className="text-base text-text-secondary leading-relaxed max-w-lg">
          {isReturning
            ? "Retoma desde donde lo dejaste. Cada actividad que completes te ayuda a conocer mejor los recursos disponibles para ti."
            : "Completa estas actividades para conocer los recursos más importantes de tu institución y comenzar con más claridad."}
        </p>
      </div>

      {hasProgress && (
        <div className="rounded-xl border border-border bg-surface p-5 space-y-4 max-w-lg">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-text-primary">Tu progreso</p>
            <span className="text-sm font-bold text-primary">{percent}%</span>
          </div>

          <div
            role="progressbar"
            aria-label="Progreso general del recorrido"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 overflow-hidden rounded-full bg-accent"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>

          <p className="text-sm text-text-secondary">
            {allDone
              ? "Has completado todas las actividades del recorrido."
              : `Has completado ${completedCount} de ${totalModules} actividades`}
          </p>

          {!allDone && nextModuleTitle && (
            <div className="flex items-start gap-2 pt-1 border-t border-border">
              <ChevronRight
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                  Tu próxima actividad
                </p>
                <p className="text-sm font-medium text-text-primary">{nextModuleTitle}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {!hasProgress && (
        <div className="rounded-lg border border-border bg-surface p-4 space-y-2 max-w-lg">
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <Clock aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
            <span>Duración aproximada: 10 minutos</span>
          </div>
          <ul className="space-y-1.5 pt-1 text-sm text-text-secondary">
            {[
              "Conocerás tu institución y sus valores",
              "Descubrirás las plataformas que usarás",
              "Aprenderás dónde pedir ayuda",
              "Explorarás los espacios del campus",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <Button size="lg" onClick={onStart} className="gap-2">
          {isReturning ? "Continuar con mi ruta" : "Comenzar mi ruta"}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
