"use client";

import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  Info,
  Lightbulb,
  ListChecks,
  Map,
  PlayCircle,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ExplorationItem, ItemType, OnboardingModule } from "../types/onboarding-flow";

const ITEM_TYPE_LABELS: Record<ItemType, string> = {
  document: "Documento",
  video: "Video",
  info: "Información",
  map: "Mapa",
};

function ItemIcon({ type, seen }: { type: ItemType; seen: boolean }) {
  const cls = cn("h-5 w-5", seen ? "text-success" : "text-primary");
  if (type === "document") return <FileText aria-hidden="true" className={cls} />;
  if (type === "video") return <PlayCircle aria-hidden="true" className={cls} />;
  if (type === "map") return <Map aria-hidden="true" className={cls} />;
  return <Info aria-hidden="true" className={cls} />;
}

interface ExplorationCardProps {
  item: ExplorationItem;
  expanded: boolean;
  onToggle: (id: string) => void;
  onMarkSeen: (id: string) => void;
}

function ExplorationCard({ item, expanded, onToggle, onMarkSeen }: ExplorationCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border transition-all duration-200",
        item.seen
          ? "border-success/20 bg-success/5"
          : expanded
          ? "border-primary/40 bg-surface shadow-sm"
          : "border-border bg-surface hover:border-primary/30 hover:shadow-sm",
      )}
    >
      <button
        type="button"
        onClick={() => onToggle(item.id)}
        aria-expanded={expanded}
        className="flex w-full items-start gap-4 p-4 text-left"
      >
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors",
            item.seen ? "bg-success/10" : "bg-accent",
          )}
        >
          <ItemIcon type={item.type} seen={item.seen} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={cn(
                "text-sm font-medium sm:text-base",
                item.seen ? "text-text-secondary" : "text-text-primary",
              )}
            >
              {item.title}
            </span>
            {item.seen && (
              <span className="text-xs font-medium text-success">Revisado</span>
            )}
          </div>
          <p className="mt-1 text-sm text-text-secondary leading-relaxed">
            {item.description}
          </p>
        </div>

        {item.seen ? (
          <CheckCircle2
            aria-hidden="true"
            className="h-5 w-5 shrink-0 self-center text-success"
          />
        ) : expanded ? (
          <ChevronDown
            aria-hidden="true"
            className="h-5 w-5 shrink-0 self-center text-text-secondary"
          />
        ) : (
          <ChevronRight
            aria-hidden="true"
            className="h-5 w-5 shrink-0 self-center text-text-secondary"
          />
        )}
      </button>

      {expanded && (
        <div className="border-t border-border px-4 pb-4 pt-3 space-y-4">
          <span className="inline-block rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-primary">
            {ITEM_TYPE_LABELS[item.type]}
          </span>

          {item.whatToDo && item.whatToDo.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                <ListChecks aria-hidden="true" className="h-3.5 w-3.5" />
                Qué debes hacer
              </div>
              <ul className="space-y-1.5">
                {item.whatToDo.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm leading-relaxed text-text-primary"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                    />
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {item.whyItMatters && (
            <div className="flex items-start gap-2.5 rounded-lg border border-primary/20 bg-accent px-3 py-2.5">
              <Lightbulb aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-primary mb-1">
                  Por qué importa
                </p>
                <p className="text-sm leading-relaxed text-text-secondary">
                  {item.whyItMatters}
                </p>
              </div>
            </div>
          )}

          {item.resourceSlug && (
            <Link
              href={`/demo-resource/${item.resourceSlug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              <ExternalLink aria-hidden="true" className="h-4 w-4" />
              Abrir recurso de apoyo
            </Link>
          )}

          {item.seen ? (
            <p className="text-xs font-medium text-success flex items-center gap-1.5">
              <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
              Revisado
            </p>
          ) : (
            <Button
              size="sm"
              onClick={() => onMarkSeen(item.id)}
            >
              Ya lo revisé
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

interface OnboardingExplorationProps {
  module: OnboardingModule;
  totalModules: number;
  exploredCount: number;
  onSeen: (id: string) => void;
  onComplete: () => void;
  onBack: () => void;
  resourceUrl?: string;
}

export function OnboardingExploration({
  module,
  totalModules,
  exploredCount,
  onSeen,
  onComplete,
  onBack,
}: OnboardingExplorationProps) {
  const resourceUrl = module.resourceUrl;
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  const totalItems = module.items.length;
  const allExplored = exploredCount === totalItems && totalItems > 0;
  const oneLeft = exploredCount === totalItems - 1 && !allExplored;

  function handleToggle(id: string) {
    setExpandedItemId((prev) => (prev === id ? null : id));
  }

  function handleMarkSeen(id: string) {
    onSeen(id);
    setExpandedItemId(null);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="space-y-2">
        <span className="inline-block rounded-full bg-accent px-3 py-0.5 text-xs font-medium text-primary">
          Actividad {module.order} de {totalModules}
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
          {module.title}
        </h1>
        {allExplored ? (
          <p className="text-base font-medium text-success">
            ¡Excelente! Revisaste todo el contenido de esta actividad.
          </p>
        ) : oneLeft ? (
          <p className="text-base text-text-secondary">
            Solo falta uno. Estás muy cerca de completar esta actividad.
          </p>
        ) : (
          <p className="text-base text-text-secondary">
            Revisa cada contenido para conocer este recurso importante de tu institución.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm text-text-secondary">
          <span>Contenidos revisados</span>
          <span>
            {exploredCount} de {totalItems}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={`Progreso de exploración: ${module.title}`}
          aria-valuenow={Math.round((exploredCount / totalItems) * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 overflow-hidden rounded-full bg-accent"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300"
            style={{
              width: `${Math.round((exploredCount / totalItems) * 100)}%`,
            }}
          />
        </div>
      </div>

      {resourceUrl && (
        <div className="flex items-center gap-3 rounded-xl border border-primary/20 bg-accent px-4 py-3">
          <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
          <p className="flex-1 text-sm text-text-primary">
            Abre este recurso de apoyo para revisar información complementaria del módulo.
          </p>
          <Link
            href={resourceUrl}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 text-sm font-medium text-primary hover:underline"
          >
            Abrir recurso de apoyo
          </Link>
        </div>
      )}

      <ul className="space-y-3" role="list">
        {module.items.map((item) => (
          <li key={item.id}>
            <ExplorationCard
              item={item}
              expanded={expandedItemId === item.id}
              onToggle={handleToggle}
              onMarkSeen={handleMarkSeen}
            />
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button variant="secondary" className="w-full sm:w-auto" onClick={onBack}>
          ← Anterior
        </Button>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button
            className="w-full gap-2 sm:w-auto"
            onClick={allExplored ? onComplete : undefined}
            disabled={!allExplored}
          >
            Marcar módulo como completado
            {allExplored && <ArrowRight aria-hidden="true" className="h-4 w-4" />}
          </Button>
          {!allExplored && (
            <p className="text-xs text-text-secondary">
              Revisa todos los contenidos de este módulo antes de marcarlo como completado.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
