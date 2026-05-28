import "server-only";

import { db } from "@/db";
import { auditLogs, type AuditAction } from "@/db/schema";

export const auditActionLabels: Record<AuditAction, string> = {
  create_user: "Created user",
  update_user_details: "Updated user details",
  self_update_profile: "Updated own profile",
  update_user_role: "Changed user role",
  toggle_user_active: "Changed user active state",
  reset_user_password: "Reset user password",
  change_own_password: "Changed own password",
};

export async function writeAuditLog(input: {
  actorUserId?: string | null;
  targetUserId?: string | null;
  action: AuditAction;
  message: string;
}) {
  await db.insert(auditLogs).values({
    actorUserId: input.actorUserId ?? null,
    targetUserId: input.targetUserId ?? null,
    action: input.action,
    message: input.message,
  });
}
