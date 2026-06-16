"use client";

import { CalendarDays, Clock, MapPin } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { UpcomingEvent } from "../types";

interface EventDetailModalProps {
  event: UpcomingEvent | null;
  onClose: () => void;
}

export function EventDetailModal({ event, onClose }: EventDetailModalProps) {
  return (
    <Dialog open={!!event} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{event?.title}</DialogTitle>
        </DialogHeader>
        {event && (
          <div className="mt-2 space-y-3">
            <div className="flex items-center gap-3 text-sm text-text-secondary">
              <CalendarDays aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
              <span>{event.date}</span>
            </div>
            {event.time && (
              <div className="flex items-center gap-3 text-sm text-text-secondary">
                <Clock aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                <span>{event.time}</span>
              </div>
            )}
            {event.eventType && (
              <div className="flex items-center gap-3 text-sm text-text-secondary">
                <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                <span>{event.eventType}</span>
              </div>
            )}
            {event.description && (
              <p className="border-t border-border pt-3 text-sm leading-relaxed text-text-secondary">
                {event.description}
              </p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
