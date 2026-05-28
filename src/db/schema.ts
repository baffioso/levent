import { relations } from "drizzle-orm";
import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const auditActionValues = [
  "create_user",
  "update_user_details",
  "self_update_profile",
  "update_user_role",
  "toggle_user_active",
  "reset_user_password",
  "change_own_password",
] as const;

export const users = sqliteTable(
  "users",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    forcePasswordChange: integer("force_password_change", { mode: "boolean" })
      .notNull()
      .default(false),
    sessionVersion: integer("session_version").notNull().default(0),
    role: text("role", { enum: ["admin", "member"] })
      .$type<"admin" | "member">()
      .notNull()
      .default("member"),
    canHost: integer("can_host", { mode: "boolean" }).notNull().default(false),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date())
      .$onUpdateFn(() => new Date()),
  },
  (table) => [uniqueIndex("users_email_unique").on(table.email)],
);

export const recurrenceSeries = sqliteTable(
  "recurrence_series",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    title: text("title").notNull(),
    description: text("description").notNull(),
    weekday: integer("weekday").notNull(),
    startTime: text("start_time").notNull(),
    endTime: text("end_time").notNull(),
    locationName: text("location_name").notNull(),
    locationAddress: text("location_address").notNull(),
    locationNotes: text("location_notes").notNull().default(""),
    locationLatitude: real("location_latitude"),
    locationLongitude: real("location_longitude"),
    startDate: text("start_date").notNull(),
    endDate: text("end_date").notNull(),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    createdByUserId: text("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    hostUserId: text("host_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date())
      .$onUpdateFn(() => new Date()),
  },
  (table) => [
    index("series_creator_idx").on(table.createdByUserId),
    index("series_host_idx").on(table.hostUserId),
  ],
);

export const events = sqliteTable(
  "events",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    title: text("title").notNull(),
    description: text("description").notNull(),
    startsAt: integer("starts_at", { mode: "timestamp_ms" }).notNull(),
    endsAt: integer("ends_at", { mode: "timestamp_ms" }).notNull(),
    locationName: text("location_name").notNull(),
    locationAddress: text("location_address").notNull(),
    locationNotes: text("location_notes").notNull().default(""),
    locationLatitude: real("location_latitude"),
    locationLongitude: real("location_longitude"),
    status: text("status", { enum: ["scheduled", "cancelled"] })
      .$type<"scheduled" | "cancelled">()
      .notNull()
      .default("scheduled"),
    createdByUserId: text("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    hostUserId: text("host_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    recurrenceSeriesId: text("recurrence_series_id").references(
      () => recurrenceSeries.id,
      { onDelete: "set null" },
    ),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date())
      .$onUpdateFn(() => new Date()),
  },
  (table) => [
    index("events_starts_at_idx").on(table.startsAt),
    index("events_status_idx").on(table.status),
    index("events_series_idx").on(table.recurrenceSeriesId),
    index("events_creator_idx").on(table.createdByUserId),
    index("events_host_idx").on(table.hostUserId),
  ],
);

export const eventAttendees = sqliteTable(
  "event_attendees",
  {
    eventId: text("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    primaryKey({ columns: [table.eventId, table.userId] }),
    index("event_attendees_user_idx").on(table.userId),
  ],
);

export const auditLogs = sqliteTable(
  "audit_logs",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    actorUserId: text("actor_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    targetUserId: text("target_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    action: text("action", { enum: auditActionValues })
      .$type<(typeof auditActionValues)[number]>()
      .notNull(),
    message: text("message").notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("audit_logs_actor_idx").on(table.actorUserId),
    index("audit_logs_target_idx").on(table.targetUserId),
    index("audit_logs_action_idx").on(table.action),
    index("audit_logs_created_at_idx").on(table.createdAt),
  ],
);

export const usersRelations = relations(users, ({ many }) => ({
  eventsCreated: many(events),
  eventsHosted: many(events, { relationName: "eventHost" }),
  attendance: many(eventAttendees),
  recurrenceSeriesCreated: many(recurrenceSeries),
  recurrenceSeriesHosted: many(recurrenceSeries, { relationName: "seriesHost" }),
}));

export const recurrenceSeriesRelations = relations(
  recurrenceSeries,
  ({ one, many }) => ({
    createdBy: one(users, {
      fields: [recurrenceSeries.createdByUserId],
      references: [users.id],
    }),
    host: one(users, {
      relationName: "seriesHost",
      fields: [recurrenceSeries.hostUserId],
      references: [users.id],
    }),
    events: many(events),
  }),
);

export const eventsRelations = relations(events, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [events.createdByUserId],
    references: [users.id],
  }),
  host: one(users, {
    relationName: "eventHost",
    fields: [events.hostUserId],
    references: [users.id],
  }),
  recurrenceSeries: one(recurrenceSeries, {
    fields: [events.recurrenceSeriesId],
    references: [recurrenceSeries.id],
  }),
  attendees: many(eventAttendees),
}));

export const eventAttendeesRelations = relations(eventAttendees, ({ one }) => ({
  event: one(events, {
    fields: [eventAttendees.eventId],
    references: [events.id],
  }),
  user: one(users, {
    fields: [eventAttendees.userId],
    references: [users.id],
  }),
}));

export type UserRole = typeof users.$inferSelect.role;
export type EventStatus = typeof events.$inferSelect.status;
export type AuditAction = typeof auditLogs.$inferSelect.action;
