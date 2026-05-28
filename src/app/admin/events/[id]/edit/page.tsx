import { notFound } from "next/navigation";

import { updateEventAction } from "@/actions/event-actions";
import { EventForm } from "@/components/forms/event-form";
import { PageHeader } from "@/components/ui/page-header";
import { getEventForEdit, getHostUsers } from "@/db/queries";
import { toDateTimeLocalValue } from "@/lib/format";

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await getEventForEdit(id);

  if (!event) {
    notFound();
  }

  const hostOptions = await getHostUsers(event.hostUserId);

  const action = updateEventAction.bind(null, event.id);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Edit event"
        description="Update event details or cancel the event."
      />

      <EventForm
        action={action}
        submitLabel="Save changes"
        values={{
          title: event.title,
          description: event.description,
          startsAt: toDateTimeLocalValue(event.startsAt),
          endsAt: toDateTimeLocalValue(event.endsAt),
          locationName: event.locationName,
          locationAddress: event.locationAddress,
          locationNotes: event.locationNotes,
          locationLatitude: event.locationLatitude,
          locationLongitude: event.locationLongitude,
          hostUserId: event.hostUserId,
          status: event.status,
        }}
        hostOptions={hostOptions}
      />
    </div>
  );
}
