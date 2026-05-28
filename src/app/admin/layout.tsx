import { redirect } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireAdmin();

  if (user.forcePasswordChange) {
    redirect("/account/password");
  }

  return <AppShell user={user}>{children}</AppShell>;
}
