import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AccountLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireUser();

  return <AppShell user={user}>{children}</AppShell>;
}
