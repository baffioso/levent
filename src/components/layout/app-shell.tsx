import Link from "next/link";

import { logoutAction } from "@/actions/auth-actions";
import { SubmitButton } from "@/components/ui/submit-button";

type AppShellProps = {
  children: React.ReactNode;
  user: {
    name: string;
    email: string;
    role: "admin" | "member";
  };
};

export function AppShell({ children, user }: AppShellProps) {
  const nav = [
    { href: "/events", label: "Events" },
    { href: "/my-events", label: "My events" },
    { href: "/account/profile", label: "Account" },
    ...(user.role === "admin"
      ? [
          { href: "/admin", label: "Admin" },
          { href: "/admin/users", label: "Users" },
          { href: "/admin/audit-logs", label: "Audit logs" },
          { href: "/admin/series", label: "Recurring" },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <Link href="/" className="text-lg font-semibold tracking-tight text-slate-950">
              Paddle Club Events
            </Link>
            <p className="text-sm text-slate-500">Small, self-hosted club scheduling</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-md px-3 py-2 hover:bg-slate-100 hover:text-slate-950"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-3 rounded-lg bg-slate-100 px-3 py-2 text-sm">
              <div>
                <div className="font-medium text-slate-900">{user.name}</div>
                <div className="text-slate-500">{user.email}</div>
              </div>
              <form action={logoutAction}>
                <SubmitButton
                  pendingLabel="Signing out..."
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  Sign out
                </SubmitButton>
              </form>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
