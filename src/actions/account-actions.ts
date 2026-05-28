"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { getUserByEmail, getUserById } from "@/db/queries";
import { users } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { writeAuditLog } from "@/lib/audit";
import { requireUser } from "@/lib/session";
import { editOwnProfileSchema } from "@/lib/validations";

function flattenFormErrors(error: { flatten: () => { fieldErrors: Record<string, string[] | undefined> } }) {
  return error.flatten().fieldErrors;
}

export async function updateOwnProfileAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const currentUser = await requireUser();

  const parsed = editOwnProfileSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return {
      error: "Please correct the highlighted fields.",
      fieldErrors: flattenFormErrors(parsed.error),
    };
  }

  const user = await getUserById(currentUser.id);

  if (!user || !user.active) {
    return {
      error: "Unable to update your profile right now.",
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
    })
    .where(eq(users.id, user.id));

  const changes = [
    user.name !== parsed.data.name ? `name: ${user.name} → ${parsed.data.name}` : null,
    user.email !== parsed.data.email ? `email: ${user.email} → ${parsed.data.email}` : null,
  ].filter(Boolean);

  if (changes.length > 0) {
    await writeAuditLog({
      actorUserId: user.id,
      targetUserId: user.id,
      action: "self_update_profile",
      message: changes.join("; "),
    });
  }

  revalidatePath("/account/profile");
  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath("/admin/audit-logs");

  return {
    success: "Profile updated.",
  };
}
