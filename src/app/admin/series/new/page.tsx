import { addMonths, format } from "date-fns";

import { createSeriesAction } from "@/actions/event-actions";
import { SeriesForm } from "@/components/forms/series-form";
import { PageHeader } from "@/components/ui/page-header";
import { getHostUsers } from "@/db/queries";

export default async function NewSeriesPage() {
  const today = new Date();
  const hostOptions = await getHostUsers();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Create recurring series"
        description="Create a weekly template and immediately generate matching event occurrences."
      />

      <SeriesForm
        action={createSeriesAction}
        submitLabel="Create series"
        values={{
          title: "",
          description: "",
          weekday: today.getDay(),
          startTime: "18:00",
          endTime: "20:00",
          locationName: "",
          locationAddress: "",
          locationNotes: "",
          locationLatitude: null,
          locationLongitude: null,
          hostUserId: null,
          startDate: format(today, "yyyy-MM-dd"),
          endDate: format(addMonths(today, 3), "yyyy-MM-dd"),
        }}
        hostOptions={hostOptions}
      />
    </div>
  );
}
