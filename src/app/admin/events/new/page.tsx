import { format } from "date-fns";

import { createEventAction } from "@/actions/event-actions";
import { EventForm } from "@/components/forms/event-form";
import { PageHeader } from "@/components/ui/page-header";
import { getHostUsers } from "@/db/queries";

function defaultDateTime(offsetHours: number) {
  const value = new Date();
  value.setMinutes(0, 0, 0);
  value.setHours(value.getHours() + offsetHours);
  return format(value, "yyyy-MM-dd'T'HH:mm");
}

export default async function NewEventPage() {
  const hostOptions = await getHostUsers();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Create event"
        description="Add a one-off event members can join."
      />

      <EventForm
        action={createEventAction}
        submitLabel="Create event"
        values={{
          title: "",
          description: "",
          startsAt: defaultDateTime(24),
          endsAt: defaultDateTime(26),
          locationName: "",
          locationAddress: "",
          locationNotes: "",
          locationLatitude: null,
          locationLongitude: null,
          hostUserId: null,
          status: "scheduled",
        }}
        hostOptions={hostOptions}
      />
    </div>
  );
}
