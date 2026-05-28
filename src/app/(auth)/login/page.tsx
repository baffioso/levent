import { redirect } from "next/navigation";

import { LoginForm } from "@/components/forms/login-form";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ passwordChanged?: string }>;
}) {
  const [user, resolvedSearchParams] = await Promise.all([
    getCurrentUser(),
    searchParams,
  ]);

  if (user) {
    if (user.forcePasswordChange) {
      redirect("/account/password");
    }

    redirect(user.role === "admin" ? "/admin" : "/events");
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full max-w-5xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-6">
          <div className="inline-flex rounded-full bg-sky-100 px-3 py-1 text-sm font-medium text-sky-700">
            Paddle Club Events
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              Keep club events simple and easy to join.
            </h1>
            <p className="max-w-xl text-lg leading-8 text-slate-600">
              Members can sign in, see upcoming sessions, and manage attendance. Admins can create one-off or recurring events and view attendee lists.
            </p>
          </div>
          {resolvedSearchParams.passwordChanged ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 shadow-sm">
              Your password was updated. Please sign in again.
            </div>
          ) : null}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
            <p className="font-medium text-slate-900">Seeded demo accounts</p>
            <ul className="mt-3 space-y-2">
              <li>
                Admin: <span className="font-mono">admin@paddleclub.test</span> / <span className="font-mono">password123</span>
              </li>
              <li>
                Member: <span className="font-mono">member@paddleclub.test</span> / <span className="font-mono">password123</span>
              </li>
            </ul>
          </div>
        </div>

        <LoginForm />
      </div>
    </div>
  );
}
