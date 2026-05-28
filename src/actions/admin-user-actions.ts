"use server";

import { and, count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { db } from "@/db";
import { getUserByEmail, getUserById } from "@/db/queries";
import { users } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { writeAuditLog } from "@/lib/audit";
import { hashPassword } from "@/lib/passwords";
import { requireAdmin } from "@/lib/session";
import { createUserSchema, editUserSchema } from "@/lib/validations";

function flattenFormErrors(error: { flatten: () => { fieldErrors: Record<string, string[] | undefined> } }) {
  return error.flatten().fieldErrors;
}

async function countActiveAdmins() {
  const result = await db
    .select({ value: count() })
    .from(users)
    .where(and(eq(users.role, "admin"), eq(users.active, true)))
    .get();

  return result?.value ?? 0;
}

export async function createUserAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireAdmin();

  const parsed = createUserSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return {
      error: "Please correct the highlighted fields.",
      fieldErrors: flattenFormErrors(parsed.error),
    };
  }

  const existingUser = await getUserByEmail(parsed.data.email);

  if (existingUser) {
    return {
      error: "A user with that email already exists.",
      fieldErrors: {
        email: ["Email is already in use"],
      },
    };
  }

  const createdUserId = crypto.randomUUID();

  await db.insert(users).values({
    id: createdUserId,
    name: parsed.data.name,
    email: parsed.data.email,
    passwordHash: await hashPassword(parsed.data.password),
    role: parsed.data.role,
    canHost: parsed.data.canHost,
    active: true,
    forcePasswordChange: true,
  });

  await writeAuditLog({
    actorUserId: admin.id,
    targetUserId: createdUserId,
    action: "create_user",
    message: `Created ${parsed.data.role} user ${parsed.data.email}${parsed.data.canHost ? " (host-enabled)" : ""}`,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath("/admin/audit-logs");
  redirect("/admin/users");
}

export async function updateUserDetailsAction(
  userId: string,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireAdmin();

  const parsed = editUserSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return {
      error: "Please correct the highlighted fields.",
      fieldErrors: flattenFormErrors(parsed.error),
    };
  }

  const user = await getUserById(userId);

  if (!user) {
    return {
      error: "User not found.",
    };
  }

  const existingUser = await getUserByEmail(parsed.data.email);

  if (existingUser && existingUser.id !== user.id) {
    return {
      error: "A user with that email already exists.",
      fieldErrors: {
        email: ["Email is already in use"],
      },
    };
  }

  await db
    .update(users)
    .set({
      name: parsed.data.name,
      email: parsed.data.email,
      canHost: parsed.data.canHost,
    })
    .where(eq(users.id, user.id));

  const changes = [
    user.name !== parsed.data.name ? `name: ${user.name} → ${parsed.data.name}` : null,
    user.email !== parsed.data.email ? `email: ${user.email} → ${parsed.data.email}` : null,
    user.canHost !== parsed.data.canHost
      ? `host status: ${user.canHost ? "enabled" : "disabled"} → ${parsed.data.canHost ? "enabled" : "disabled"}`
      : null,
  ].filter(Boolean);

  if (changes.length > 0) {
    await writeAuditLog({
      actorUserId: admin.id,
      targetUserId: user.id,
      action: "update_user_details",
      message: changes.join("; "),
    });
  }

  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath("/admin/audit-logs");
  revalidatePath(`/admin/users/${user.id}/edit`);

  return {
    success: "User details updated.",
  };
}

export async function toggleUserActiveAction(userId: string, nextActive: boolean) {
  const admin = await requireAdmin();

  if (admin.id === userId && !nextActive) {
    return;
  }

  const user = await db.select().from(users).where(eq(users.id, userId)).get();

  if (!user) {
    return;
  }

  if (user.role === "admin" && user.active && !nextActive) {
    const activeAdmins = await countActiveAdmins();

    if (activeAdmins <= 1) {
      return;
    }
  }

  await db.update(users).set({ active: nextActive }).where(eq(users.id, userId));

  await writeAuditLog({
    actorUserId: admin.id,
    targetUserId: user.id,
    action: "toggle_user_active",
    message: `${nextActive ? "Activated" : "Deactivated"} ${user.email}`,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath("/admin/audit-logs");
}

export async function updateUserRoleAction(userId: string, nextRole: "admin" | "member") {
  const admin = await requireAdmin();

  if (admin.id === userId) {
    return;
  }

  const user = await db.select().from(users).where(eq(users.id, userId)).get();

  if (!user || user.role === nextRole) {
    return;
  }

  if (user.role === "admin" && user.active && nextRole === "member") {
    const activeAdmins = await countActiveAdmins();

    if (activeAdmins <= 1) {
      return;
    }
  }

  await db.update(users).set({ role: nextRole }).where(eq(users.id, userId));

  await writeAuditLog({
    actorUserId: admin.id,
    targetUserId: user.id,
    action: "update_user_role",
    message: `Changed role from ${user.role} to ${nextRole}`,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath("/admin/audit-logs");
}
