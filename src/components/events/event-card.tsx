import Link from "next/link";

import { AttendanceForm } from "@/components/events/attendance-form";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateRange } from "@/lib/format";

type EventCardProps = {
  event: {
    id: string;
    title: string;
    description: string;
    startsAt: Date;
    endsAt: Date;
    locationName: string;
    locationAddress: string;
    locationNotes: string;
    hostName: string | null;
    status: "scheduled" | "cancelled";
    attendeeCount: number;
    attending: boolean;
  };
};

export function EventCard({ event }: EventCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/events/${event.id}`} className="text-xl font-semibold tracking-tight text-slate-950 hover:text-sky-700">
              {event.title}
            </Link>
            <StatusBadge status={event.status} />
            {event.attending ? (
              <span className="inline-flex rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-700">
                You&apos;re attending
              </span>
            ) : null}
          </div>

          <div className="space-y-1 text-sm text-slate-600">
            <p>{formatDateRange(event.startsAt, event.endsAt)}</p>
            <p>
              {event.locationName} · {event.locationAddress}
            </p>
            <p>{event.attendeeCount} attending</p>
            {event.hostName ? <p>Host: {event.hostName}</p> : null}
          </div>

          <p className="max-w-2xl text-sm leading-6 text-slate-700">{event.description}</p>
          {event.locationNotes ? <p className="text-sm text-slate-500">Notes: {event.locationNotes}</p> : null}
        </div>

        <div className="flex flex-col gap-3 sm:items-end">
          <Link
            href={`/events/${event.id}`}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            View details
          </Link>
          {event.status === "scheduled" ? (
            <AttendanceForm eventId={event.id} attending={event.attending} />
          ) : null}
        </div>
      </div>
    </article>
  );
}
