import { alias } from "drizzle-orm/sqlite-core";
import { and, asc, count, desc, eq, gte, like, or, sql } from "drizzle-orm";

import { db } from "@/db";
import {
  auditLogs,
  eventAttendees,
  events,
  recurrenceSeries,
  users,
  type AuditAction,
} from "@/db/schema";

export async function getUpcomingEvents(userId: string) {
  const now = new Date();
  const host = alias(users, "event_host");

  const rows = await db
    .select({
      id: events.id,
      title: events.title,
      description: events.description,
      startsAt: events.startsAt,
      endsAt: events.endsAt,
      locationName: events.locationName,
      locationAddress: events.locationAddress,
      locationNotes: events.locationNotes,
      locationLatitude: events.locationLatitude,
      locationLongitude: events.locationLongitude,
      status: events.status,
      recurrenceSeriesId: events.recurrenceSeriesId,
      hostUserId: host.id,
      hostName: host.name,
      attendingUserId: eventAttendees.userId,
      attendeeCount: sql<number>`(
        select count(*) from ${eventAttendees} where ${eventAttendees.eventId} = ${events.id}
      )`.as("attendee_count"),
    })
    .from(events)
    .leftJoin(host, eq(host.id, events.hostUserId))
    .leftJoin(
      eventAttendees,
      and(eq(eventAttendees.eventId, events.id), eq(eventAttendees.userId, userId)),
    )
    .where(gte(events.endsAt, now))
    .orderBy(asc(events.startsAt));

  return rows.map((row) => ({
    ...row,
    attending: Boolean(row.attendingUserId),
  }));
}

export async function getEventByIdForUser(eventId: string, userId: string) {
  const host = alias(users, "event_detail_host");

  const row = await db
    .select({
      id: events.id,
      title: events.title,
      description: events.description,
      startsAt: events.startsAt,
      endsAt: events.endsAt,
      locationName: events.locationName,
      locationAddress: events.locationAddress,
      locationNotes: events.locationNotes,
      locationLatitude: events.locationLatitude,
      locationLongitude: events.locationLongitude,
      status: events.status,
      recurrenceSeriesId: events.recurrenceSeriesId,
      hostUserId: host.id,
      hostName: host.name,
      attendingUserId: eventAttendees.userId,
      attendeeCount: sql<number>`(
        select count(*) from ${eventAttendees} where ${eventAttendees.eventId} = ${events.id}
      )`.as("attendee_count"),
    })
    .from(events)
    .leftJoin(host, eq(host.id, events.hostUserId))
    .leftJoin(
      eventAttendees,
      and(eq(eventAttendees.eventId, events.id), eq(eventAttendees.userId, userId)),
    )
    .where(eq(events.id, eventId))
    .get();

  if (!row) {
    return null;
  }

  return {
    ...row,
    attending: Boolean(row.attendingUserId),
  };
}

export async function getMyEvents(userId: string) {
  const now = new Date();
  const host = alias(users, "my_events_host");

  return db
    .select({
      id: events.id,
      title: events.title,
      description: events.description,
      startsAt: events.startsAt,
      endsAt: events.endsAt,
      locationName: events.locationName,
      locationAddress: events.locationAddress,
      locationNotes: events.locationNotes,
      locationLatitude: events.locationLatitude,
      locationLongitude: events.locationLongitude,
      hostUserId: host.id,
      hostName: host.name,
      status: events.status,
      attendeeCount: sql<number>`(
        select count(*) from ${eventAttendees} where ${eventAttendees.eventId} = ${events.id}
      )`.as("attendee_count"),
    })
    .from(eventAttendees)
    .innerJoin(events, eq(events.id, eventAttendees.eventId))
    .leftJoin(host, eq(host.id, events.hostUserId))
    .where(and(eq(eventAttendees.userId, userId), gte(events.endsAt, now)))
    .orderBy(asc(events.startsAt));
}

export async function getAdminEvents() {
  const host = alias(users, "admin_event_host");

  return db
    .select({
      id: events.id,
      title: events.title,
      startsAt: events.startsAt,
      endsAt: events.endsAt,
      locationName: events.locationName,
      hostName: host.name,
      status: events.status,
      attendeeCount: sql<number>`(
        select count(*) from ${eventAttendees} where ${eventAttendees.eventId} = ${events.id}
      )`.as("attendee_count"),
    })
    .from(events)
    .leftJoin(host, eq(host.id, events.hostUserId))
    .orderBy(desc(events.startsAt));
}

export async function getEventForEdit(eventId: string) {
  return db.select().from(events).where(eq(events.id, eventId)).get();
}

export async function getEventAttendees(eventId: string) {
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      joinedAt: eventAttendees.createdAt,
    })
    .from(eventAttendees)
    .innerJoin(users, eq(users.id, eventAttendees.userId))
    .where(eq(eventAttendees.eventId, eventId))
    .orderBy(asc(users.name));
}

export async function getSeriesList() {
  const host = alias(users, "series_host_list");

  return db
    .select({
      id: recurrenceSeries.id,
      title: recurrenceSeries.title,
      weekday: recurrenceSeries.weekday,
      startTime: recurrenceSeries.startTime,
      endTime: recurrenceSeries.endTime,
      locationLatitude: recurrenceSeries.locationLatitude,
      locationLongitude: recurrenceSeries.locationLongitude,
      hostUserId: host.id,
      hostName: host.name,
      startDate: recurrenceSeries.startDate,
      endDate: recurrenceSeries.endDate,
      active: recurrenceSeries.active,
      generatedCount: sql<number>`(
        select count(*) from ${events} where ${events.recurrenceSeriesId} = ${recurrenceSeries.id}
      )`.as("generated_count"),
    })
    .from(recurrenceSeries)
    .leftJoin(host, eq(host.id, recurrenceSeries.hostUserId))
    .orderBy(desc(recurrenceSeries.createdAt));
}

export async function getSeriesById(seriesId: string) {
  return db.select().from(recurrenceSeries).where(eq(recurrenceSeries.id, seriesId)).get();
}

export async function getUserById(userId: string) {
  return db.select().from(users).where(eq(users.id, userId)).get();
}

export async function getHostUsers(includeUserId?: string | null) {
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
    })
    .from(users)
    .where(
      includeUserId
        ? or(and(eq(users.active, true), eq(users.canHost, true)), eq(users.id, includeUserId))
        : and(eq(users.active, true), eq(users.canHost, true)),
    )
    .orderBy(asc(users.name), asc(users.email));
}

export async function getAdminUsers(filters?: {
  q?: string;
  role?: "admin" | "member" | "all";
  status?: "active" | "inactive" | "all";
}) {
  const conditions = [];

  if (filters?.q?.trim()) {
    const pattern = `%${filters.q.trim()}%`;
    conditions.push(or(like(users.name, pattern), like(users.email, pattern)));
  }

  if (filters?.role && filters.role !== "all") {
    conditions.push(eq(users.role, filters.role));
  }

  if (filters?.status === "active") {
    conditions.push(eq(users.active, true));
  }

  if (filters?.status === "inactive") {
    conditions.push(eq(users.active, false));
  }

  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      canHost: users.canHost,
      active: users.active,
      forcePasswordChange: users.forcePasswordChange,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(asc(users.name), asc(users.email));
}

export async function getAuditLogs(filters?: {
  q?: string;
  action?: AuditAction | "all";
}) {
  const actor = alias(users, "actor");
  const target = alias(users, "target");
  const conditions = [];

  if (filters?.q?.trim()) {
    const pattern = `%${filters.q.trim()}%`;
    conditions.push(
      or(
        like(auditLogs.message, pattern),
        like(actor.name, pattern),
        like(actor.email, pattern),
        like(target.name, pattern),
        like(target.email, pattern),
      ),
    );
  }

  if (filters?.action && filters.action !== "all") {
    conditions.push(eq(auditLogs.action, filters.action));
  }

  return db
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      message: auditLogs.message,
      createdAt: auditLogs.createdAt,
      actorUserId: auditLogs.actorUserId,
      targetUserId: auditLogs.targetUserId,
      actorName: actor.name,
      actorEmail: actor.email,
      targetName: target.name,
      targetEmail: target.email,
    })
    .from(auditLogs)
    .leftJoin(actor, eq(actor.id, auditLogs.actorUserId))
    .leftJoin(target, eq(target.id, auditLogs.targetUserId))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(auditLogs.createdAt))
    .limit(200);
}

export async function getUserByEmail(email: string) {
  return db
    .select()
    .from(users)
    .where(eq(users.email, email.trim().toLowerCase()))
    .get();
}

export async function countUsers() {
  const result = await db.select({ value: count() }).from(users).get();
  return result?.value ?? 0;
}
