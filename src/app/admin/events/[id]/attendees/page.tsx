import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/ui/page-header";
import { getEventAttendees, getEventForEdit } from "@/db/queries";
import { formatDateTime } from "@/lib/format";

export default async function EventAttendeesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [event, attendees] = await Promise.all([
    getEventForEdit(id),
    getEventAttendees(id),
  ]);

  if (!event) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Link href="/admin/events" className="text-sm font-medium text-sky-700 hover:text-sky-800">
          ← Back to events
        </Link>
        <PageHeader
          title={`Attendees · ${event.title}`}
          description={`${attendees.length} member${attendees.length === 1 ? "" : "s"} attending`}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {attendees.map((attendee) => (
              <tr key={attendee.id}>
                <td className="px-4 py-4 font-medium text-slate-950">{attendee.name}</td>
                <td className="px-4 py-4 text-slate-600">{attendee.email}</td>
                <td className="px-4 py-4 text-slate-600">{formatDateTime(attendee.joinedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
