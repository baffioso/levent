import { format } from "date-fns";

export function formatDateTime(value: Date) {
  return format(value, "EEE d MMM yyyy, HH:mm");
}

export function formatDateRange(start: Date, end: Date) {
  return `${formatDateTime(start)} – ${format(end, "HH:mm")}`;
}

export function toDateTimeLocalValue(value: Date) {
  return format(value, "yyyy-MM-dd'T'HH:mm");
}
