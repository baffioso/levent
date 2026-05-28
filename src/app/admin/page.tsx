import Link from "next/link";

import { PageHeader } from "@/components/ui/page-header";
import { getAdminEvents, getAdminUsers, getSeriesList } from "@/db/queries";

export default async function AdminDashboardPage() {
  const [events, series, clubUsers] = await Promise.all([
    getAdminEvents(),
    getSeriesList(),
    getAdminUsers(),
  ]);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin"
        description="Manage one-off events, recurring series, and attendees."
      />

      <div className="grid gap-4 md:grid-cols-5">
        <Link href="/admin/events/new" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-sky-300">
          <h2 className="text-lg font-semibold text-slate-950">Create event</h2>
          <p className="mt-2 text-sm text-slate-600">Add a one-off paddle, meetup, or session.</p>
        </Link>
        <Link href="/admin/events" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-sky-300">
          <h2 className="text-lg font-semibold text-slate-950">All events</h2>
          <p className="mt-2 text-sm text-slate-600">Review event status and attendee counts.</p>
        </Link>
        <Link href="/admin/series/new" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-sky-300">
          <h2 className="text-lg font-semibold text-slate-950">Recurring series</h2>
          <p className="mt-2 text-sm text-slate-600">Create weekly recurring club events.</p>
        </Link>
        <Link href="/admin/users" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-sky-300">
          <h2 className="text-lg font-semibold text-slate-950">Users</h2>
          <p className="mt-2 text-sm text-slate-600">Create members and manage admin access.</p>
        </Link>
        <Link href="/admin/audit-logs" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-sky-300">
          <h2 className="text-lg font-semibold text-slate-950">Audit logs</h2>
          <p className="mt-2 text-sm text-slate-600">Review profile and user-management changes.</p>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-950">Recent events</h2>
            <span className="text-sm text-slate-500">{events.length} total</span>
          </div>
          <div className="mt-4 space-y-3">
            {events.slice(0, 5).map((event) => (
              <div key={event.id} className="rounded-xl bg-slate-50 p-4">
                <div className="font-medium text-slate-950">{event.title}</div>
                <div className="mt-1 text-sm text-slate-600">
                  {event.locationName} · {event.attendeeCount} attending · {event.status}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-950">Recurring series</h2>
            <span className="text-sm text-slate-500">{series.length} total</span>
          </div>
          <div className="mt-4 space-y-3">
            {series.slice(0, 5).map((item) => (
              <div key={item.id} className="rounded-xl bg-slate-50 p-4">
                <div className="font-medium text-slate-950">{item.title}</div>
                <div className="mt-1 text-sm text-slate-600">
                  {item.generatedCount} generated events · {item.active ? "active" : "paused"}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-950">Users</h2>
            <span className="text-sm text-slate-500">{clubUsers.length} total</span>
          </div>
          <div className="mt-4 space-y-3">
            {clubUsers.slice(0, 5).map((user) => (
              <div key={user.id} className="rounded-xl bg-slate-50 p-4">
                <div className="font-medium text-slate-950">{user.name}</div>
                <div className="mt-1 text-sm text-slate-600">
                  {user.email} · {user.role} · {user.active ? "active" : "inactive"}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
