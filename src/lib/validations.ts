import { z } from "zod";

function isValidDate(value: string) {
  return !Number.isNaN(new Date(value).getTime());
}

const requiredText = (label: string) =>
  z.string().trim().min(1, `${label} is required`);

const optionalCoordinate = (
  label: string,
  minimum: number,
  maximum: number,
) =>
  z.preprocess(
    (value) => {
      if (value === "" || value === null || value === undefined) {
        return undefined;
      }

      return typeof value === "number" ? value : Number(value);
    },
    z
      .number({ error: `${label} must be a number` })
      .min(minimum, `${label} must be at least ${minimum}`)
      .max(maximum, `${label} must be at most ${maximum}`)
      .optional(),
  );

export const loginSchema = z.object({
  email: z.email("Enter a valid email address").transform((value) => value.trim().toLowerCase()),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const passwordSchema = z.string().min(8, "Password must be at least 8 characters");

const booleanCheckbox = z.preprocess(
  (value) => value === true || value === "on" || value === "true" || value === 1,
  z.boolean(),
);

const optionalUserId = z.preprocess(
  (value) => {
    if (value === "" || value === null || value === undefined) {
      return undefined;
    }

    return value;
  },
  z.uuid("Select a valid host").optional(),
);

export const editOwnProfileSchema = z.object({
  name: requiredText("Name"),
  email: z.email("Enter a valid email address").transform((value) => value.trim().toLowerCase()),
});

export const editUserSchema = editOwnProfileSchema.extend({
  canHost: booleanCheckbox.default(false),
});

export const createUserSchema = editUserSchema.extend({
  password: passwordSchema,
  role: z.enum(["admin", "member"]).default("member"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: passwordSchema,
    newPassword: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New password and confirmation must match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must be different from the current password",
    path: ["newPassword"],
  });

export const resetPasswordSchema = z.object({
  newPassword: passwordSchema,
  confirmPassword: passwordSchema,
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "New password and confirmation must match",
  path: ["confirmPassword"],
});

export const eventFormSchema = z
  .object({
    title: requiredText("Title"),
    description: requiredText("Description"),
    startsAt: z.string().refine(isValidDate, "Start date is invalid").transform((value) => new Date(value)),
    endsAt: z.string().refine(isValidDate, "End date is invalid").transform((value) => new Date(value)),
    locationName: requiredText("Location name"),
    locationAddress: requiredText("Location address"),
    locationNotes: z.string().trim().optional().default(""),
    locationLatitude: optionalCoordinate("Latitude", -90, 90),
    locationLongitude: optionalCoordinate("Longitude", -180, 180),
    hostUserId: optionalUserId,
    status: z.enum(["scheduled", "cancelled"]).default("scheduled"),
  })
  .refine((data) => data.endsAt > data.startsAt, {
    message: "End time must be after the start time",
    path: ["endsAt"],
  })
  .refine(
    (data) =>
      (data.locationLatitude === undefined && data.locationLongitude === undefined) ||
      (data.locationLatitude !== undefined && data.locationLongitude !== undefined),
    {
      message: "Select a point on the map or leave both coordinates empty",
      path: ["locationLatitude"],
    },
  );

export const recurrenceSeriesFormSchema = z
  .object({
    title: requiredText("Title"),
    description: requiredText("Description"),
    weekday: z.coerce.number().int().min(0).max(6),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, "Start time is required"),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, "End time is required"),
    locationName: requiredText("Location name"),
    locationAddress: requiredText("Location address"),
    locationNotes: z.string().trim().optional().default(""),
    locationLatitude: optionalCoordinate("Latitude", -90, 90),
    locationLongitude: optionalCoordinate("Longitude", -180, 180),
    hostUserId: optionalUserId,
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Start date is required"),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "End date is required"),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: "End time must be after the start time",
    path: ["endTime"],
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  })
  .refine(
    (data) =>
      (data.locationLatitude === undefined && data.locationLongitude === undefined) ||
      (data.locationLatitude !== undefined && data.locationLongitude !== undefined),
    {
      message: "Select a point on the map or leave both coordinates empty",
      path: ["locationLatitude"],
    },
  );
