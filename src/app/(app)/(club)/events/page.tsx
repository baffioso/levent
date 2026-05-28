import { EventCard } from "@/components/events/event-card";
import { PageHeader } from "@/components/ui/page-header";
import { getUpcomingEvents } from "@/db/queries";
import { requireUser } from "@/lib/session";

export default async function EventsPage() {
  const user = await requireUser();
  const upcomingEvents = await getUpcomingEvents(user.id);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Upcoming events"
        description="See the next sessions, club outings, and recurring paddles."
        action={user.role === "admin" ? { href: "/admin/events/new", label: "Create event" } : undefined}
      />

      {upcomingEvents.length > 0 ? (
        <div className="space-y-4">
          {upcomingEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
          No upcoming events yet.
        </div>
      )}
    </div>
  );
}
