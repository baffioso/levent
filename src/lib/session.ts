import "server-only";

import { auth } from "@/auth";
import { getUserById } from "@/db/queries";
import { redirect } from "next/navigation";

export async function getCurrentUser() {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const user = await getUserById(session.user.id);

  if (!user || !user.active) {
    return null;
  }

  if (
    typeof session.sessionVersion === "number" &&
    session.sessionVersion !== user.sessionVersion
  ) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    forcePasswordChange: user.forcePasswordChange,
  };
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireAdmin() {
  const user = await requireUser();

  if (user.role !== "admin") {
    redirect("/events");
  }

  return user;
}
