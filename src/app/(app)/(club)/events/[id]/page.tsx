import Link from "next/link";
import { notFound } from "next/navigation";

import { AttendanceForm } from "@/components/events/attendance-form";
import { EventLocationMap } from "@/components/maps/event-location-map";
import { StatusBadge } from "@/components/ui/status-badge";
import { getEventByIdForUser } from "@/db/queries";
import { formatDateRange } from "@/lib/format";
import { getOpenStreetMapLink } from "@/lib/maps";
import { requireUser } from "@/lib/session";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const event = await getEventByIdForUser(id, user.id);

  if (!event) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <Link href="/events" className="text-sm font-medium text-sky-700 hover:text-sky-800">
        ← Back to events
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-semibold tracking-tight text-slate-950">{event.title}</h1>
              <StatusBadge status={event.status} />
            </div>

            <div className="space-y-2 text-sm text-slate-600">
              <p>{formatDateRange(event.startsAt, event.endsAt)}</p>
              <p>
                {event.locationName} · {event.locationAddress}
              </p>
              {event.locationNotes ? <p>Notes: {event.locationNotes}</p> : null}
              {event.hostName ? <p>Host: {event.hostName}</p> : null}
              <p>{event.attendeeCount} members attending</p>
              {event.locationLatitude != null && event.locationLongitude != null ? (
                <p>
                  <a
                    href={getOpenStreetMapLink(event.locationLatitude, event.locationLongitude)}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-sky-700 hover:text-sky-800"
                  >
                    Open location in OpenStreetMap
                  </a>
                </p>
              ) : null}
            </div>

            <div className="prose prose-slate max-w-none text-sm leading-7 text-slate-700">
              <p>{event.description}</p>
            </div>
          </div>

          {event.status === "scheduled" ? (
            <AttendanceForm eventId={event.id} attending={event.attending} />
          ) : null}
        </div>

        {event.locationLatitude != null && event.locationLongitude != null ? (
          <div className="mt-8 space-y-3">
            <h2 className="text-lg font-semibold text-slate-950">Location map</h2>
            <EventLocationMap
              latitude={event.locationLatitude}
              longitude={event.locationLongitude}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
