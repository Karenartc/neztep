"use client";

import { useEffect, useState } from "react";
import { Bell, FileText, HelpCircle, Search } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { FeaturedBanner } from "./FeaturedBanner";
import { ResourceCard } from "./ResourceCard";
import { NezBotCTA } from "./NezBotCTA";
import {
  FILTER_CATEGORIES,
  QUICK_LINKS,
} from "../data/resources-mock";
import type { FilterCategory, ResourceItem } from "../types";

interface ApiResource {
  id: string;
  title?: string;
  description?: string;
  category?: string;
  href?: string;
  [key: string]: unknown;
}

function toResourceItem(r: ApiResource): ResourceItem {
  const categoryMap: Record<string, ResourceItem["category"]> = {
    academic: "academic",
    administrative: "admin",
    admin: "admin",
    wellbeing: "wellbeing",
    health: "wellbeing",
    financial: "financial",
  };
  return {
    id: r.id,
    title: (r.title as string) ?? "Recurso",
    description: (r.description as string) ?? "",
    Icon: FileText,
    category: categoryMap[r.category as string] ?? "academic",
    href: (r.href as string) ?? "#",
  };
}

export function ResourcesClientPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<FilterCategory>("all");
  const [apiResources, setApiResources] = useState<ResourceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/resources", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.resources)) {
          setApiResources((data.resources as ApiResource[]).map(toResourceItem));
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const filteredResources = apiResources.filter((item) => {
    const matchesCategory =
      activeCategory === "all" || item.category === activeCategory;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <main className="flex flex-col gap-6">
      {/* Page header */}
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary md:text-3xl">
            Centro de información
          </h1>
          <p className="mt-1 text-sm text-text-secondary md:text-base">
            Encuentra recursos, trámites y servicios importantes para tu vida universitaria.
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

      {/* Featured banner */}
      <FeaturedBanner quickLinks={QUICK_LINKS} />

      {/* Search */}
      <div className="relative">
        <Search
          aria-hidden="true"
          className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
        />
        <Input
          type="search"
          placeholder="Buscar recursos, trámites o servicios..."
          className="min-h-12 rounded-xl pl-10 text-base"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Buscar recursos"
        />
      </div>

      {/* Category filter chips */}
      <div
        role="group"
        aria-label="Filtrar por categoría"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {FILTER_CATEGORIES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => setActiveCategory(value)}
            aria-pressed={activeCategory === value}
            className={cn(
              "shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              activeCategory === value
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-text-secondary hover:bg-accent hover:text-primary",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Resources grid */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-text-primary">
            Recursos institucionales
          </h2>
          <p className="mt-0.5 text-sm text-text-secondary">
            Explora toda la información organizada por categorías.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : filteredResources.length > 0 ? (
          <ul
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
            role="list"
            aria-label="Recursos institucionales"
          >
            {filteredResources.map((item) => (
              <li key={item.id}>
                <ResourceCard item={item} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-border bg-surface py-12 text-center">
            <p className="text-sm font-medium text-text-primary">Sin información disponible</p>
            <p className="text-xs text-text-secondary">
              La institución aún no ha cargado contenido.
            </p>
          </div>
        )}
      </section>

      {/* NezBot CTA */}
      <NezBotCTA />
    </main>
  );
}
