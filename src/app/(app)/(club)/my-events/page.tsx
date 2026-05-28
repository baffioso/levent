import Link from "next/link";

import { cancelAttendanceAction } from "@/actions/attendance-actions";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { SubmitButton } from "@/components/ui/submit-button";
import { getMyEvents } from "@/db/queries";
import { formatDateRange } from "@/lib/format";
import { requireUser } from "@/lib/session";

export default async function MyEventsPage() {
  const user = await requireUser();
  const events = await getMyEvents(user.id);

  return (
    <div className="space-y-8">
      <PageHeader
        title="My events"
        description="Events you have already joined."
      />

      {events.length > 0 ? (
        <div className="space-y-4">
          {events.map((event) => (
            <article key={event.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/events/${event.id}`} className="text-xl font-semibold tracking-tight text-slate-950 hover:text-sky-700">
                      {event.title}
                    </Link>
                    <StatusBadge status={event.status} />
                  </div>
                  <div className="space-y-1 text-sm text-slate-600">
                    <p>{formatDateRange(event.startsAt, event.endsAt)}</p>
                    <p>
                      {event.locationName} · {event.locationAddress}
                    </p>
                    <p>{event.attendeeCount} attending</p>
                    {event.hostName ? <p>Host: {event.hostName}</p> : null}
                  </div>
                </div>

                {event.status === "scheduled" ? (
                  <form action={cancelAttendanceAction.bind(null, event.id)}>
                    <SubmitButton
                      pendingLabel="Cancelling..."
                      className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                    >
                      Cancel attendance
                    </SubmitButton>
                  </form>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
          You have not joined any upcoming events yet.
        </div>
      )}
    </div>
  );
}
