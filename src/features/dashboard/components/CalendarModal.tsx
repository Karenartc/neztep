"use client";

import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { UpcomingEvent } from "../types";

const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

const DAY_LABELS = ["L", "M", "X", "J", "V", "S", "D"];

function buildCalendarDays(year: number, month: number): (number | null)[] {
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0=Sun
  const offset = (firstDayOfWeek - 1 + 7) % 7; // Monday-first offset
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = Array(offset).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

export function getEventDateParts(
  event: UpcomingEvent,
): { year: number; month: number; day: number } | null {
  if (event.isoDate) {
    const d = new Date(event.isoDate);
    if (!Number.isNaN(d.getTime())) {
      return { year: d.getFullYear(), month: d.getMonth(), day: d.getDate() };
    }
  }
  return null;
}

export function buildEventsByDay(
  events: UpcomingEvent[],
  year: number,
  month: number,
): Map<number, UpcomingEvent[]> {
  const map = new Map<number, UpcomingEvent[]>();
  events.forEach((event) => {
    const parts = getEventDateParts(event);
    if (parts && parts.year === year && parts.month === month) {
      const existing = map.get(parts.day) ?? [];
      existing.push(event);
      map.set(parts.day, existing);
    }
  });
  return map;
}

interface CalendarModalProps {
  events: UpcomingEvent[];
  open: boolean;
  onClose: () => void;
}

export function CalendarModal({ events, open, onClose }: CalendarModalProps) {
  const now = new Date();

  const [currentYear, setCurrentYear] = useState(() => {
    if (events.length === 0) return now.getFullYear();
    const parts = getEventDateParts(events[0]);
    return parts?.year ?? now.getFullYear();
  });
  const [currentMonth, setCurrentMonth] = useState(() => {
    if (events.length === 0) return now.getMonth();
    const parts = getEventDateParts(events[0]);
    return parts?.month ?? now.getMonth();
  });
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const calendarDays = buildCalendarDays(currentYear, currentMonth);
  const eventsByDay = buildEventsByDay(events, currentYear, currentMonth);

  const visibleEvents = events.filter((e) => {
    const parts = getEventDateParts(e);
    return parts && parts.year === currentYear && parts.month === currentMonth;
  });

  // When a day is selected, show only its events; otherwise show all month events
  const panelEvents = selectedDay !== null ? (eventsByDay.get(selectedDay) ?? []) : [];

  function prevMonth() {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear((y) => y - 1); }
    else setCurrentMonth((m) => m - 1);
    setSelectedDay(null);
  }

  function nextMonth() {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear((y) => y + 1); }
    else setCurrentMonth((m) => m + 1);
    setSelectedDay(null);
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) onClose(); }}>
      <DialogContent className="flex max-h-[90vh] max-w-3xl flex-col overflow-hidden p-0">
        <DialogHeader className="shrink-0 border-b border-border px-6 py-4">
          <DialogTitle>Calendario de eventos</DialogTitle>
        </DialogHeader>

        <div className="flex flex-1 flex-col overflow-y-auto sm:flex-row sm:overflow-hidden">
          {/* Calendar grid */}
          <div className="flex-1 overflow-y-auto border-b border-border p-5 sm:border-b-0 sm:border-r">
            <div className="mb-4 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={prevMonth}
                aria-label="Mes anterior"
                className="flex h-8 w-8 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-muted hover:text-text-primary"
              >
                <ChevronLeft aria-hidden="true" className="h-4 w-4" />
              </button>
              <span className="text-sm font-semibold text-text-primary">
                {MONTH_NAMES[currentMonth]} {currentYear}
              </span>
              <button
                type="button"
                onClick={nextMonth}
                aria-label="Mes siguiente"
                className="flex h-8 w-8 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-muted hover:text-text-primary"
              >
                <ChevronRight aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-1 grid grid-cols-7">
              {DAY_LABELS.map((label) => (
                <div
                  key={label}
                  className="py-1 text-center text-xs font-medium text-text-secondary"
                >
                  {label}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7">
              {calendarDays.map((day, i) => {
                const dayEvents = day !== null ? (eventsByDay.get(day) ?? []) : [];
                const hasEvents = dayEvents.length > 0;
                const isSelected = day !== null && selectedDay === day;
                return (
                  <div key={i} className="flex items-center justify-center py-0.5">
                    {day === null ? null : hasEvents ? (
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedDay((prev) => (prev === day ? null : day))
                        }
                        aria-label={`${day}: ${dayEvents.length > 1 ? `${dayEvents.length} eventos` : dayEvents[0]!.title}`}
                        className={cn(
                          "relative flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-colors",
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : "bg-accent text-primary hover:bg-primary hover:text-primary-foreground",
                        )}
                      >
                        {day}
                        {dayEvents.length > 1 && (
                          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
                            {dayEvents.length}
                          </span>
                        )}
                      </button>
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center text-sm text-text-primary">
                        {day}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Event panel */}
          <div className="w-full overflow-y-auto p-5 sm:w-72">
            {selectedDay !== null ? (
              <>
                <div className="mb-3 flex items-center justify-between gap-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                    {selectedDay} de {MONTH_NAMES[currentMonth]}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedDay(null)}
                    className="flex shrink-0 items-center gap-0.5 text-xs text-text-secondary transition-colors hover:text-text-primary"
                  >
                    <ChevronLeft aria-hidden="true" className="h-3 w-3" />
                    Volver al mes completo
                  </button>
                </div>
                {panelEvents.length === 0 ? (
                  <p className="text-sm text-text-secondary">Sin eventos ese día.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {panelEvents.map((event) => (
                      <li key={event.id}>
                        <div className="rounded-lg border border-border bg-surface p-3 transition-colors hover:border-primary/30 hover:bg-accent">
                          <div className="flex gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent">
                              <CalendarDays
                                aria-hidden="true"
                                className="h-4 w-4 text-primary"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold leading-snug text-text-primary">
                                {event.title}
                              </p>
                              <p className="mt-0.5 text-xs text-text-secondary">
                                {[event.eventType, event.date].filter(Boolean).join(" · ")}
                              </p>
                              <p className="text-xs text-text-secondary">{event.time}</p>
                              {event.href && (
                                <Link
                                  href={event.href}
                                  onClick={onClose}
                                  className="mt-2 inline-block text-xs font-medium text-primary hover:underline"
                                >
                                  Ver detalle →
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                  {visibleEvents.length > 0
                    ? `${visibleEvents.length} evento${visibleEvents.length !== 1 ? "s" : ""} este mes`
                    : "Sin eventos este mes"}
                </p>
                <p className="text-sm text-text-secondary">
                  {visibleEvents.length > 0
                    ? "Selecciona un día con eventos para ver el detalle."
                    : "No hay eventos programados para este mes."}
                </p>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
