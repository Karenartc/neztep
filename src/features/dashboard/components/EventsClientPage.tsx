"use client";

import { useEffect, useState } from "react";
import { CalendarDays, CalendarX2, Clock, MapPin } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarModal } from "./CalendarModal";
import type { UpcomingEvent } from "../types";

interface ApiEvent {
  id: string;
  title: string;
  description?: string;
  location?: string;
  startDate: string | null;
  endDate: string | null;
}

interface EventGroup {
  dateLabel: string;
  isoDate: string;
  events: ApiEvent[];
}

function formatDateLabel(iso: string): string {
  return new Date(iso).toLocaleDateString("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  const h = d.getHours();
  const m = d.getMinutes();
  if (h === 0 && m === 0) return null;
  return d.toLocaleTimeString("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function groupEventsByDate(events: ApiEvent[]): EventGroup[] {
  const map = new Map<string, ApiEvent[]>();
  for (const event of events) {
    const key = event.startDate ? event.startDate.slice(0, 10) : "sin-fecha";
    const existing = map.get(key) ?? [];
    existing.push(event);
    map.set(key, existing);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([isoDate, evs]) => ({
      dateLabel: isoDate === "sin-fecha" ? "Sin fecha" : formatDateLabel(`${isoDate}T12:00:00`),
      isoDate,
      events: evs,
    }));
}

function isUpcoming(isoDate: string): boolean {
  if (isoDate === "sin-fecha") return true;
  return new Date(`${isoDate}T23:59:59`) >= new Date();
}

function toCalendarEvent(event: ApiEvent): UpcomingEvent {
  const d = event.startDate ? new Date(event.startDate) : null;
  return {
    id: event.id,
    title: event.title,
    date: d
      ? d.toLocaleDateString("es-CL", { day: "numeric", month: "short" })
      : "",
    time: d
      ? d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false })
      : "",
    category: "event",
    eventType: event.location ?? "",
    status: "upcoming",
    description: event.description,
    isoDate: event.startDate ?? undefined,
  };
}

export function EventsClientPage() {
  const [events, setEvents] = useState<ApiEvent[] | null>(null);
  const [error, setError] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);

  useEffect(() => {
    fetch("/api/events", { credentials: "include" })
      .then((r) => r.json())
      .then((data: { events?: ApiEvent[] }) => {
        setEvents(data.events ?? []);
      })
      .catch(() => {
        setError(true);
        setEvents([]);
      });
  }, []);

  const isLoading = events === null && !error;

  if (isLoading) {
    return (
      <main className="flex flex-col gap-6">
        <div>
          <Skeleton className="h-8 w-48 rounded-lg" />
          <Skeleton className="mt-2 h-4 w-72 rounded-lg" />
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full rounded-2xl" />
        ))}
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex flex-col gap-6">
        <h1 className="text-2xl font-semibold text-text-primary">Eventos</h1>
        <div className="flex flex-col items-center gap-2 py-16 text-center">
          <CalendarX2 aria-hidden="true" className="h-10 w-10 text-text-secondary" />
          <p className="text-sm font-medium text-text-primary">No se pudieron cargar los eventos</p>
          <p className="text-xs text-text-secondary">Intenta recargar la página.</p>
        </div>
      </main>
    );
  }

  const groups = groupEventsByDate(events ?? []);
  const upcomingGroups = groups.filter((g) => isUpcoming(g.isoDate));
  const pastGroups = groups.filter((g) => !isUpcoming(g.isoDate));

  const calendarEvents: UpcomingEvent[] = (events ?? []).map(toCalendarEvent);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Eventos institucionales</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Todos los eventos publicados por tu institución.
          </p>
        </div>
        {(events ?? []).length > 0 && (
          <button
            type="button"
            onClick={() => setCalendarOpen(true)}
            className="flex shrink-0 items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-muted"
          >
            <CalendarDays aria-hidden="true" className="h-4 w-4" />
            Ver en calendario
          </button>
        )}
      </div>

      {upcomingGroups.length === 0 && pastGroups.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-center">
          <CalendarX2 aria-hidden="true" className="h-10 w-10 text-text-secondary" />
          <p className="text-sm font-medium text-text-primary">Sin eventos publicados</p>
          <p className="text-xs text-text-secondary">
            La institución aún no ha publicado eventos.
          </p>
        </div>
      ) : (
        <>
          {upcomingGroups.length > 0 && (
            <section aria-labelledby="upcoming-heading">
              <h2
                id="upcoming-heading"
                className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-secondary"
              >
                Próximos eventos
              </h2>
              <div className="space-y-3">
                {upcomingGroups.map((group) => (
                  <EventDayGroup key={group.isoDate} group={group} />
                ))}
              </div>
            </section>
          )}

          {pastGroups.length > 0 && (
            <section aria-labelledby="past-heading">
              <h2
                id="past-heading"
                className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-secondary"
              >
                Eventos anteriores
              </h2>
              <div className="space-y-3 opacity-70">
                {pastGroups.map((group) => (
                  <EventDayGroup key={group.isoDate} group={group} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <CalendarModal
        events={calendarEvents}
        open={calendarOpen}
        onClose={() => setCalendarOpen(false)}
      />
    </main>
  );
}

function EventDayGroup({ group }: { group: EventGroup }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <CalendarDays aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
        <p className="text-sm font-semibold capitalize text-text-primary">
          {group.dateLabel}
        </p>
      </div>
      <ul className="space-y-3">
        {group.events.map((event) => {
          const time = formatTime(event.startDate);
          return (
            <li
              key={event.id}
              className="border-t border-border pt-3 first:border-0 first:pt-0"
            >
              <p className="font-medium text-text-primary">{event.title}</p>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                {time && (
                  <span className="flex items-center gap-1 text-xs text-text-secondary">
                    <Clock aria-hidden="true" className="h-3 w-3" />
                    {time}
                  </span>
                )}
                {event.location && (
                  <span className="flex items-center gap-1 text-xs text-text-secondary">
                    <MapPin aria-hidden="true" className="h-3 w-3" />
                    {event.location}
                  </span>
                )}
              </div>
              {event.description && (
                <p className="mt-1 text-sm text-text-secondary">{event.description}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
