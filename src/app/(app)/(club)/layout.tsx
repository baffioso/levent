import { redirect } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ClubLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireUser();

  if (user.forcePasswordChange) {
    redirect("/account/password");
  }

  return <AppShell user={user}>{children}</AppShell>;
}
