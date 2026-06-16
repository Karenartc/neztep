"use client";

import { useEffect, useState } from "react";
import { Bell, HelpCircle, MapPin, Search } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { FILTER_CHIPS } from "../data/campus-mock";
import { useCampus } from "../hooks/use-campus";
import type { ActiveFilter, BuildingCategory } from "../types";
import { BuildingDetail } from "./BuildingDetail";
import { BuildingsList } from "./BuildingsList";
import { CATEGORY_COLORS, CampusMap } from "./CampusMap";

const ALL_FILTER = { id: "fc-all", label: "Todos", value: "all" as ActiveFilter };

const FILTER_OPTIONS = [
  ALL_FILTER,
  ...FILTER_CHIPS.map((c) => ({ id: c.id, label: c.label, value: c.category as ActiveFilter })),
];

export function CampusClientPage() {
  const { points, selectedPointId, selectPoint, selectedDetail, isLoading } = useCampus();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("all");

  const afterSearch =
    search.trim() === ""
      ? points
      : points.filter(
          (p) =>
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.description.toLowerCase().includes(search.toLowerCase()) ||
            (p.building ?? "").toLowerCase().includes(search.toLowerCase()),
        );

  // Default: featured only. With search: all matches. With category: all in category.
  const visiblePoints =
    activeFilter !== "all"
      ? afterSearch.filter((p) => p.category === (activeFilter as BuildingCategory))
      : search.trim() !== ""
      ? afterSearch
      : afterSearch.filter((p) => p.isFeatured ?? false);

  const visiblePointIds = new Set(visiblePoints.map((p) => p.pointId));

  // Auto-select first visible when filter/search removes current selection from view.
  useEffect(() => {
    if (visiblePoints.length > 0 && !visiblePointIds.has(selectedPointId)) {
      selectPoint(visiblePoints[0].pointId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilter, search]);

  const activeLabel =
    activeFilter === "all"
      ? null
      : CATEGORY_COLORS[activeFilter as BuildingCategory]?.label ?? activeFilter;

  return (
    <main className="flex flex-col gap-6">
      {/* Header */}
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary md:text-3xl">
            Campus
          </h1>
          <p className="mt-1 text-sm text-text-secondary md:text-base">
            Encuentra oficinas, servicios y espacios importantes de tu institución.
          </p>
        </div>
        <div className="hidden shrink-0 items-center gap-1 md:flex">
          <Button size="icon" variant="ghost" aria-label="Notificaciones">
            <Bell aria-hidden="true" className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" aria-label="Ayuda">
            <HelpCircle aria-hidden="true" className="h-4 w-4" />
          </Button>
          <Avatar name="Estudiante Sede" className="ml-1" />
        </div>
      </header>

      {/* Search */}
      <div className="relative">
        <Search
          aria-hidden="true"
          className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
        />
        <Input
          type="search"
          placeholder="Buscar biblioteca, bienestar, impresión, laboratorios..."
          className="min-h-12 rounded-xl pl-10 text-base"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Buscar en el campus"
        />
      </div>

      {/* Category filter chips — also serve as the visual legend */}
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium text-text-secondary">Explorar por categoría</p>
        <div
          role="group"
          aria-label="Filtrar por categoría"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {FILTER_OPTIONS.map(({ id, label, value }) => {
            const categoryColor =
              value !== "all" ? CATEGORY_COLORS[value as BuildingCategory]?.dot : null;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveFilter(value)}
                aria-pressed={activeFilter === value}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  activeFilter === value
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-text-secondary hover:bg-accent hover:text-primary",
                )}
              >
                {categoryColor && (
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: categoryColor }}
                    aria-hidden="true"
                  />
                )}
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Context panel — always visible */}
      <div className="rounded-xl border border-border bg-surface px-4 py-3">
        <p className="text-sm font-semibold text-text-primary">Descubre tu campus</p>
        <p className="mt-0.5 text-xs text-text-secondary">
          Explora edificios, servicios y espacios importantes para orientarte durante tus primeras
          semanas en la institución.
        </p>
        <p className="mt-2 text-xs font-medium text-primary">
          {activeLabel ? `Mostrando: ${activeLabel}` : "Mostrando lugares esenciales"}
        </p>
      </div>

      {/* Main content */}
      {isLoading ? (
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[240px_1fr_280px]">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" style={{ aspectRatio: "16/9" }} />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : points.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-border bg-surface py-12 text-center">
          <MapPin className="h-8 w-8 text-text-secondary" aria-hidden="true" />
          <p className="text-sm font-medium text-text-primary">Sin información disponible</p>
          <p className="text-xs text-text-secondary">
            La institución aún no ha cargado contenido del campus.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[240px_1fr_280px] lg:items-start">
          {/* Left col (mobile: last): POI list */}
          <div className="order-3 rounded-xl border border-border bg-surface p-4 lg:order-1">
            {visiblePoints.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <MapPin className="h-6 w-6 text-text-secondary" aria-hidden="true" />
                <p className="text-sm font-medium text-text-primary">Sin resultados</p>
                <p className="text-xs text-text-secondary">
                  No encontramos puntos de interés para esta categoría.
                </p>
              </div>
            ) : (
              <BuildingsList
                points={visiblePoints}
                selectedPointId={selectedPointId}
                onSelectPoint={selectPoint}
              />
            )}
          </div>

          {/* Center col (mobile: first): map */}
          <div className="order-1 rounded-xl border border-border bg-surface p-2 lg:order-2">
            <CampusMap
              points={points}
              selectedPointId={selectedPointId}
              onSelectPoint={selectPoint}
              visiblePointIds={visiblePointIds}
            />
          </div>

          {/* Right col (mobile: second): detail */}
          <div className="order-2 rounded-xl border border-border bg-surface p-4 lg:order-3">
            {selectedDetail ? (
              <BuildingDetail detail={selectedDetail} />
            ) : (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <MapPin className="h-6 w-6 text-text-secondary" aria-hidden="true" />
                <p className="text-xs text-text-secondary">
                  Selecciona un punto en el mapa para ver el detalle.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
