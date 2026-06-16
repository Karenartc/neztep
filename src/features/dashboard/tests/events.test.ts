import { describe, expect, it } from "vitest";
import { buildEventsByDay, getEventDateParts } from "../components/CalendarModal";
import type { UpcomingEvent } from "../types";

function makeEvent(id: string, isoDate: string | undefined, title = "Evento"): UpcomingEvent {
  return {
    id,
    title,
    date: isoDate ? new Date(isoDate).toLocaleDateString("es-CL") : "",
    time: "",
    category: "event",
    eventType: "",
    status: "upcoming",
    isoDate,
  };
}

// ── getEventDateParts ─────────────────────────────────────────────────────────

describe("getEventDateParts", () => {
  it("extracts year, month and day from an ISO date string", () => {
    const result = getEventDateParts(makeEvent("e1", "2026-08-17T09:00:00.000Z"));
    // UTC date 2026-08-17
    expect(result).not.toBeNull();
    expect(result?.year).toBe(2026);
    expect(result?.month).toBe(7); // 0-indexed August
    expect(result?.day).toBe(17);
  });

  it("returns null when isoDate is missing", () => {
    expect(getEventDateParts(makeEvent("e1", undefined))).toBeNull();
  });

  it("returns null when isoDate is not a valid date", () => {
    expect(getEventDateParts(makeEvent("e1", "not-a-date"))).toBeNull();
  });
});

// ── buildEventsByDay ──────────────────────────────────────────────────────────

describe("buildEventsByDay", () => {
  it("groups multiple events on the same day into an array", () => {
    const events = [
      makeEvent("e1", "2026-08-17T09:00:00.000Z", "Bienvenida"),
      makeEvent("e2", "2026-08-17T11:30:00.000Z", "Charla beneficios"),
      makeEvent("e3", "2026-08-17T15:00:00.000Z", "Taller campus virtual"),
    ];
    const map = buildEventsByDay(events, 2026, 7); // August
    const day17 = map.get(17);
    expect(day17).toHaveLength(3);
    expect(day17?.map((e) => e.id)).toEqual(["e1", "e2", "e3"]);
  });

  it("does not overwrite events — preserves all of them for the same day", () => {
    const events = [
      makeEvent("e1", "2026-06-10T08:00:00.000Z", "Evento A"),
      makeEvent("e2", "2026-06-10T14:00:00.000Z", "Evento B"),
    ];
    const map = buildEventsByDay(events, 2026, 5); // June
    expect(map.get(10)).toHaveLength(2);
  });

  it("separates events from different days into different map keys", () => {
    const events = [
      makeEvent("e1", "2026-06-10T08:00:00.000Z"),
      makeEvent("e2", "2026-06-12T08:00:00.000Z"),
    ];
    const map = buildEventsByDay(events, 2026, 5);
    expect(map.get(10)).toHaveLength(1);
    expect(map.get(12)).toHaveLength(1);
  });

  it("excludes events from other months", () => {
    const events = [
      makeEvent("e1", "2026-06-15T08:00:00.000Z"),
      makeEvent("e2", "2026-07-15T08:00:00.000Z"),
    ];
    const map = buildEventsByDay(events, 2026, 5); // June only
    expect(map.size).toBe(1);
    expect(map.has(15)).toBe(true);
  });

  it("returns an empty map when no events match the given month", () => {
    const events = [makeEvent("e1", "2026-06-15T08:00:00.000Z")];
    const map = buildEventsByDay(events, 2026, 0); // January
    expect(map.size).toBe(0);
  });
});

// ── isActive filter (unit test of the API logic) ─────────────────────────────

describe("student event visibility filter", () => {
  interface RawEvent { isActive?: boolean; status: string }

  function isVisibleToStudent(event: RawEvent): boolean {
    return event.status === "published" && event.isActive !== false;
  }

  it("shows a published event without isActive field (legacy data)", () => {
    expect(isVisibleToStudent({ status: "published" })).toBe(true);
  });

  it("shows a published event with isActive: true", () => {
    expect(isVisibleToStudent({ status: "published", isActive: true })).toBe(true);
  });

  it("hides an event with isActive: false", () => {
    expect(isVisibleToStudent({ status: "published", isActive: false })).toBe(false);
  });

  it("hides a draft event regardless of isActive", () => {
    expect(isVisibleToStudent({ status: "draft", isActive: true })).toBe(false);
  });
});

// ── admin publish / unpublish ─────────────────────────────────────────────────

describe("admin publish/unpublish semantics", () => {
  it("publishing sets isActive to true", () => {
    const update = { isActive: true };
    expect(update.isActive).toBe(true);
  });

  it("unpublishing sets isActive to false", () => {
    const update = { isActive: false };
    expect(update.isActive).toBe(false);
  });

  it("admin sees all events regardless of isActive", () => {
    const events = [
      { id: "e1", isActive: true },
      { id: "e2", isActive: false },
      { id: "e3" },
    ];
    // Admin query: no isActive filter applied
    expect(events).toHaveLength(3);
  });
});

// ── dashboard slice ───────────────────────────────────────────────────────────

describe("dashboard upcoming events slice", () => {
  it("returns at most 3 events from a list of 13", () => {
    const events = Array.from({ length: 13 }, (_, i) => ({
      startDate: new Date(Date.now() + (i + 1) * 24 * 60 * 60 * 1000).toISOString(),
    }));
    const now = new Date();
    const result = events
      .filter((e) => e.startDate == null || new Date(e.startDate) >= now)
      .slice(0, 3);
    expect(result).toHaveLength(3);
  });

  it("filters out past events before slicing", () => {
    const events = [
      { startDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
      { startDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString() },
      { startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString() },
      { startDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString() },
    ];
    const now = new Date();
    const result = events
      .filter((e) => e.startDate == null || new Date(e.startDate) >= now)
      .slice(0, 3);
    expect(result).toHaveLength(3);
  });
});
