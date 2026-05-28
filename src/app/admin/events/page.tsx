import Link from "next/link";

import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { getAdminEvents } from "@/db/queries";
import { formatDateRange } from "@/lib/format";

export default async function AdminEventsPage() {
  const events = await getAdminEvents();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Manage events"
        description="Create, update, cancel, and inspect attendee lists."
        action={{ href: "/admin/events/new", label: "New event" }}
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Event</th>
              <th className="px-4 py-3 font-medium">When</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Attendees</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {events.map((event) => (
              <tr key={event.id} className="align-top">
                <td className="px-4 py-4">
                  <div className="font-medium text-slate-950">{event.title}</div>
                  <div className="text-slate-500">{event.locationName}</div>
                  {event.hostName ? <div className="text-slate-500">Host: {event.hostName}</div> : null}
                </td>
                <td className="px-4 py-4 text-slate-600">{formatDateRange(event.startsAt, event.endsAt)}</td>
                <td className="px-4 py-4">
                  <StatusBadge status={event.status} />
                </td>
                <td className="px-4 py-4 text-slate-600">{event.attendeeCount}</td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-3">
                    <Link href={`/admin/events/${event.id}/edit`} className="font-medium text-sky-700 hover:text-sky-800">
                      Edit
                    </Link>
                    <Link href={`/admin/events/${event.id}/attendees`} className="font-medium text-sky-700 hover:text-sky-800">
                      Attendees
                    </Link>
                    <Link href={`/events/${event.id}`} className="font-medium text-slate-600 hover:text-slate-900">
                      View
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
