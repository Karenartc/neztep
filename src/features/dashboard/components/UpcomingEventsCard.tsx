"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, CalendarX2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarModal } from "./CalendarModal";
import { EventDetailModal } from "./EventDetailModal";
import type { UpcomingEvent } from "../types";

interface UpcomingEventsCardProps {
  events: UpcomingEvent[];
}

export function UpcomingEventsCard({ events }: UpcomingEventsCardProps) {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<UpcomingEvent | null>(null);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Próximos eventos</CardTitle>
        </CardHeader>
        <CardContent>
          {events.length === 0 ? (
            <div className="flex flex-col items-center gap-1 py-6 text-center">
              <CalendarX2 aria-hidden="true" className="h-8 w-8 text-text-secondary" />
              <p className="text-sm font-medium text-text-primary">Sin eventos próximos</p>
              <p className="text-xs text-text-secondary">La institución aún no ha publicado eventos.</p>
            </div>
          ) : (
            <ul className="space-y-1" role="list">
              {events.map((event) => (
                <li key={event.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(event)}
                    className="flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-muted"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-accent">
                      <CalendarDays aria-hidden="true" className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-text-primary">
                        {event.title}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {[event.eventType, event.date, event.time]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-3 flex items-center justify-between gap-2">
            <Link
              href="/events"
              className="text-sm font-medium text-primary hover:underline"
            >
              Ver todos los eventos
            </Link>
            {events.length > 0 && (
              <button
                type="button"
                onClick={() => setCalendarOpen(true)}
                className="text-sm text-text-secondary hover:underline"
              >
                Ver calendario
              </button>
            )}
          </div>
        </CardContent>
      </Card>

      <CalendarModal
        events={events}
        open={calendarOpen}
        onClose={() => setCalendarOpen(false)}
      />

      <EventDetailModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </>
  );
}
