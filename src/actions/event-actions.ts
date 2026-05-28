"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { db } from "@/db";
import { events, recurrenceSeries } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { buildOccurrencesFromSeries } from "@/lib/recurrence";
import { requireAdmin } from "@/lib/session";
import { eventFormSchema, recurrenceSeriesFormSchema } from "@/lib/validations";

function flattenFormErrors(error: { flatten: () => { fieldErrors: Record<string, string[] | undefined> } }) {
  return error.flatten().fieldErrors;
}

export async function createEventAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireAdmin();

  const parsed = eventFormSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return {
      error: "Please correct the highlighted fields.",
      fieldErrors: flattenFormErrors(parsed.error),
    };
  }

  await db.insert(events).values({
    ...parsed.data,
    createdByUserId: admin.id,
  });

  revalidatePath("/admin/events");
  revalidatePath("/events");
  redirect("/admin/events");
}

export async function updateEventAction(
  eventId: string,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const parsed = eventFormSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return {
      error: "Please correct the highlighted fields.",
      fieldErrors: flattenFormErrors(parsed.error),
    };
  }

  await db
    .update(events)
    .set(parsed.data)
    .where(eq(events.id, eventId));

  revalidatePath("/admin/events");
  revalidatePath(`/admin/events/${eventId}/edit`);
  revalidatePath(`/events/${eventId}`);
  revalidatePath("/events");
  redirect("/admin/events");
}

async function generateMissingOccurrences(seriesId: string) {
  const series = await db
    .select()
    .from(recurrenceSeries)
    .where(eq(recurrenceSeries.id, seriesId))
    .get();

  if (!series || !series.active) {
    return 0;
  }

  const candidates = buildOccurrencesFromSeries(series);

  if (candidates.length === 0) {
    return 0;
  }

  const existing = await db
    .select({ startsAt: events.startsAt })
    .from(events)
    .where(eq(events.recurrenceSeriesId, series.id));

  const existingStarts = new Set(existing.map((item) => item.startsAt.getTime()));

  const values = candidates
    .filter((item) => !existingStarts.has(item.startsAt.getTime()))
    .map((item) => ({
      ...item,
      createdByUserId: series.createdByUserId,
      recurrenceSeriesId: series.id,
      status: "scheduled" as const,
    }));

  if (values.length === 0) {
    return 0;
  }

  await db.insert(events).values(values);
  return values.length;
}

export async function createSeriesAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireAdmin();

  const parsed = recurrenceSeriesFormSchema.safeParse(
    Object.fromEntries(formData.entries()),
  );

  if (!parsed.success) {
    return {
      error: "Please correct the highlighted fields.",
      fieldErrors: flattenFormErrors(parsed.error),
    };
  }

  const seriesId = crypto.randomUUID();

  await db.insert(recurrenceSeries).values({
    id: seriesId,
    ...parsed.data,
    createdByUserId: admin.id,
  });

  await generateMissingOccurrences(seriesId);

  revalidatePath("/admin/series");
  revalidatePath("/admin/events");
  revalidatePath("/events");
  redirect("/admin/series");
}

export async function generateSeriesOccurrencesAction(seriesId: string) {
  await requireAdmin();

  await generateMissingOccurrences(seriesId);

  revalidatePath("/admin/series");
  revalidatePath("/admin/events");
  revalidatePath("/events");
}

export async function toggleSeriesActiveAction(seriesId: string, active: boolean) {
  await requireAdmin();

  await db
    .update(recurrenceSeries)
    .set({ active })
    .where(eq(recurrenceSeries.id, seriesId));

  revalidatePath("/admin/series");
}
