import Link from "next/link";

import { toggleUserActiveAction, updateUserRoleAction } from "@/actions/admin-user-actions";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { getAdminUsers } from "@/db/queries";
import { formatDateTime } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string; status?: string }>;
}) {
  const currentUser = await requireAdmin();
  const resolvedSearchParams = await searchParams;
  const q = resolvedSearchParams.q?.trim() ?? "";
  const role = resolvedSearchParams.role ?? "all";
  const status = resolvedSearchParams.status ?? "all";
  const users = await getAdminUsers({
    q,
    role: role as "admin" | "member" | "all",
    status: status as "active" | "inactive" | "all",
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Users"
        description="Manage member and admin access to the club app."
        action={{ href: "/admin/users/new", label: "New user" }}
      />

      <form className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-end">
        <div className="space-y-2">
          <label htmlFor="q" className="text-sm font-medium text-slate-700">
            Search
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Search by name or email"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="role" className="text-sm font-medium text-slate-700">
            Role
          </label>
          <select
            id="role"
            name="role"
            defaultValue={role}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
          >
            <option value="all">All roles</option>
            <option value="admin">Admin</option>
            <option value="member">Member</option>
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="status" className="text-sm font-medium text-slate-700">
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={status}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-lg bg-sky-600 px-4 py-2 font-medium text-white hover:bg-sky-700"
          >
            Filter
          </button>
          <Link
            href="/admin/users"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
          >
            Clear
          </Link>
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Created</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {users.length > 0 ? (
              users.map((user) => {
                const isSelf = user.id === currentUser.id;
                const nextRole = user.role === "admin" ? "member" : "admin";

                return (
                  <tr key={user.id} className="align-top">
                    <td className="px-4 py-4">
                      <div className="font-medium text-slate-950">{user.name}</div>
                      <div className="text-slate-500">{user.email}</div>
                      {isSelf ? <div className="mt-1 text-xs font-medium text-sky-700">You</div> : null}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${user.role === "admin" ? "bg-violet-100 text-violet-700" : "bg-slate-200 text-slate-700"}`}>
                          {user.role}
                        </span>
                        {user.canHost ? (
                          <span className="inline-flex rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-700">
                            host
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${user.active ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                          {user.active ? "active" : "inactive"}
                        </span>
                        {user.forcePasswordChange ? (
                          <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
                            must change password
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-slate-600">{formatDateTime(user.createdAt)}</td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-3">
                        <Link
                          href={`/admin/users/${user.id}/edit`}
                          className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Edit
                        </Link>
                        {isSelf ? (
                          <Link
                            href="/account/password"
                            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Change password
                          </Link>
                        ) : (
                          <>
                            <Link
                              href={`/admin/users/${user.id}/password`}
                              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Reset password
                            </Link>
                            <form action={updateUserRoleAction.bind(null, user.id, nextRole)}>
                              <SubmitButton
                                pendingLabel="Saving..."
                                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                              >
                                {user.role === "admin" ? "Make member" : "Make admin"}
                              </SubmitButton>
                            </form>
                            <form action={toggleUserActiveAction.bind(null, user.id, !user.active)}>
                              <SubmitButton
                                pendingLabel="Saving..."
                                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                              >
                                {user.active ? "Deactivate" : "Activate"}
                              </SubmitButton>
                            </form>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No users match the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
