import {
  ArrowRight,
  BookOpen,
  Building2,
  Clock,
  ExternalLink,
  GraduationCap,
  HeartHandshake,
  Laptop,
  Lightbulb,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { OnboardingModule } from "../types/onboarding-flow";

function CategoryIcon({ category }: { category?: string }) {
  const cls = "h-6 w-6 text-primary";
  switch (category?.toLowerCase()) {
    case "institucion":
      return <Building2 aria-hidden="true" className={cls} />;
    case "plataformas":
      return <Laptop aria-hidden="true" className={cls} />;
    case "academico":
      return <BookOpen aria-hidden="true" className={cls} />;
    case "campus":
      return <MapPin aria-hidden="true" className={cls} />;
    case "apoyo":
      return <HeartHandshake aria-hidden="true" className={cls} />;
    default:
      return <GraduationCap aria-hidden="true" className={cls} />;
  }
}

interface OnboardingModuleIntroProps {
  module: OnboardingModule;
  totalModules: number;
  onStart: () => void;
}

export function OnboardingModuleIntro({
  module,
  totalModules,
  onStart,
}: OnboardingModuleIntroProps) {
  const isCompleted = module.status === "completed";

  return (
    <div className="flex flex-col gap-8">
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent">
            <CategoryIcon category={module.category} />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
              {isCompleted ? "Ya completaste este paso" : "Tu próxima misión"}
            </span>
            <span className="text-xs text-text-secondary">
              Actividad {module.order} de {totalModules}
            </span>
          </div>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
          {module.title}
        </h1>
        <p className="text-base text-text-secondary leading-relaxed">
          {module.description}
        </p>
      </div>

      {module.benefit && (
        <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-accent px-4 py-4">
          <Lightbulb aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary mb-1">
              Por qué importa
            </p>
            <p className="text-sm leading-relaxed text-text-secondary">{module.benefit}</p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4">
          <Clock aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-semibold text-text-primary">Tiempo estimado</p>
            <p className="mt-0.5 text-sm text-text-secondary">{module.duration}</p>
          </div>
        </div>

        {module.resourceUrl && (
          <Link
            href={module.resourceUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary/30 hover:bg-accent/50"
          >
            <ExternalLink aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-semibold text-text-primary">Abrir recurso de apoyo</p>
              <p className="mt-0.5 text-sm text-text-secondary">Información complementaria del módulo</p>
            </div>
          </Link>
        )}
      </div>

      <div className="space-y-3">
        <p className="text-sm font-semibold text-text-primary">En esta actividad descubrirás:</p>
        <ul className="space-y-2">
          {module.preview.map((item) => (
            <li key={item} className="flex items-start gap-3 text-sm text-text-secondary">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
              />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <Button size="lg" className="w-full gap-2 sm:w-auto" onClick={onStart}>
          {isCompleted ? "Revisar actividad" : "Explorar este módulo"}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
