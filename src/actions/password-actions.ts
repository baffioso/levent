"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { signOut } from "@/auth";
import { db } from "@/db";
import { getUserById } from "@/db/queries";
import { users } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { writeAuditLog } from "@/lib/audit";
import { hashPassword, verifyPassword } from "@/lib/passwords";
import { requireAdmin, requireUser } from "@/lib/session";
import { changePasswordSchema, resetPasswordSchema } from "@/lib/validations";

function flattenFormErrors(error: { flatten: () => { fieldErrors: Record<string, string[] | undefined> } }) {
  return error.flatten().fieldErrors;
}

export async function changeOwnPasswordAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const currentUser = await requireUser();

  const parsed = changePasswordSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return {
      error: "Please correct the highlighted fields.",
      fieldErrors: flattenFormErrors(parsed.error),
    };
  }

  const dbUser = await getUserById(currentUser.id);

  if (!dbUser || !dbUser.active) {
    return {
      error: "Unable to update your password right now.",
    };
  }

  const currentPasswordValid = await verifyPassword(
    parsed.data.currentPassword,
    dbUser.passwordHash,
  );

  if (!currentPasswordValid) {
    return {
      error: "Your current password is incorrect.",
      fieldErrors: {
        currentPassword: ["Current password is incorrect"],
      },
    };
  }

  await db
    .update(users)
    .set({
      passwordHash: await hashPassword(parsed.data.newPassword),
      forcePasswordChange: false,
      sessionVersion: dbUser.sessionVersion + 1,
    })
    .where(eq(users.id, dbUser.id));

  await writeAuditLog({
    actorUserId: dbUser.id,
    targetUserId: dbUser.id,
    action: "change_own_password",
    message: "Changed own password",
  });

  revalidatePath("/account/password");
  revalidatePath("/admin/audit-logs");

  await signOut({ redirectTo: "/login?passwordChanged=1" });
  return {};
}

export async function resetUserPasswordAction(
  userId: string,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireAdmin();

  if (admin.id === userId) {
    redirect("/account/password");
  }

  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData.entries()));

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

  await db
    .update(users)
    .set({
      passwordHash: await hashPassword(parsed.data.newPassword),
      forcePasswordChange: true,
      sessionVersion: user.sessionVersion + 1,
    })
    .where(eq(users.id, user.id));

  await writeAuditLog({
    actorUserId: admin.id,
    targetUserId: user.id,
    action: "reset_user_password",
    message: `Reset password for ${user.email}`,
  });

  revalidatePath("/admin/users");
  revalidatePath("/admin/audit-logs");
  revalidatePath(`/admin/users/${user.id}/password`);

  return {
    success: `Password updated for ${user.email}. Existing sessions were invalidated.`,
  };
}
