import { addDays, format, parseISO } from "date-fns";

import type { recurrenceSeries } from "@/db/schema";

type Series = typeof recurrenceSeries.$inferSelect;

export const WEEKDAY_OPTIONS = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
] as const;

export function weekdayLabel(weekday: number) {
  return WEEKDAY_OPTIONS.find((option) => option.value === weekday)?.label ?? "Unknown";
}

export function buildOccurrencesFromSeries(series: Series) {
  const start = parseISO(series.startDate);
  const end = parseISO(series.endDate);
  const dates: Date[] = [];

  for (let cursor = start; cursor <= end; cursor = addDays(cursor, 1)) {
    if (cursor.getDay() === series.weekday) {
      dates.push(new Date(cursor));
    }
  }

  return dates.map((date) => {
    const datePart = format(date, "yyyy-MM-dd");
    const startsAt = new Date(`${datePart}T${series.startTime}:00`);
    const endsAt = new Date(`${datePart}T${series.endTime}:00`);

    return {
      title: series.title,
      description: series.description,
      startsAt,
      endsAt,
      locationName: series.locationName,
      locationAddress: series.locationAddress,
      locationNotes: series.locationNotes,
      locationLatitude: series.locationLatitude,
      locationLongitude: series.locationLongitude,
      hostUserId: series.hostUserId,
    };
  });
}
