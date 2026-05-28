"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { eventAttendees, events } from "@/db/schema";
import { requireUser } from "@/lib/session";

export async function attendEventAction(eventId: string) {
  const user = await requireUser();

  const event = await db
    .select({ id: events.id, status: events.status })
    .from(events)
    .where(eq(events.id, eventId))
    .get();

  if (!event || event.status === "cancelled") {
    return;
  }

  await db
    .insert(eventAttendees)
    .values({ eventId, userId: user.id })
    .onConflictDoNothing();

  revalidatePath("/events");
  revalidatePath(`/events/${eventId}`);
  revalidatePath("/my-events");
  revalidatePath("/admin/events");
}

export async function cancelAttendanceAction(eventId: string) {
  const user = await requireUser();

  await db
    .delete(eventAttendees)
    .where(and(eq(eventAttendees.eventId, eventId), eq(eventAttendees.userId, user.id)));

  revalidatePath("/events");
  revalidatePath(`/events/${eventId}`);
  revalidatePath("/my-events");
  revalidatePath("/admin/events");
}
