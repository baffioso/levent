import { PageHeader } from "@/components/ui/page-header";
import { getAuditLogs } from "@/db/queries";
import { auditActionLabels } from "@/lib/audit";
import { formatDateTime } from "@/lib/format";

const actionOptions = [
  { value: "all", label: "All actions" },
  { value: "create_user", label: auditActionLabels.create_user },
  { value: "update_user_details", label: auditActionLabels.update_user_details },
  { value: "self_update_profile", label: auditActionLabels.self_update_profile },
  { value: "update_user_role", label: auditActionLabels.update_user_role },
  { value: "toggle_user_active", label: auditActionLabels.toggle_user_active },
  { value: "reset_user_password", label: auditActionLabels.reset_user_password },
  { value: "change_own_password", label: auditActionLabels.change_own_password },
] as const;

export default async function AuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; action?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const q = resolvedSearchParams.q?.trim() ?? "";
  const action = resolvedSearchParams.action ?? "all";

  const logs = await getAuditLogs({
    q,
    action: action as keyof typeof auditActionLabels | "all",
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Audit logs"
        description="Track user management and profile changes."
      />

      <form className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-[1.5fr_1fr_auto] md:items-end">
        <div className="space-y-2">
          <label htmlFor="q" className="text-sm font-medium text-slate-700">
            Search
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Search by name, email, or audit message"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="action" className="text-sm font-medium text-slate-700">
            Action
          </label>
          <select
            id="action"
            name="action"
            defaultValue={action}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
          >
            {actionOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-lg bg-sky-600 px-4 py-2 font-medium text-white hover:bg-sky-700"
          >
            Filter
          </button>
          <a
            href="/admin/audit-logs"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
          >
            Clear
          </a>
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">When</th>
              <th className="px-4 py-3 font-medium">Actor</th>
              <th className="px-4 py-3 font-medium">Action</th>
              <th className="px-4 py-3 font-medium">Target</th>
              <th className="px-4 py-3 font-medium">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {logs.map((log) => (
              <tr key={log.id} className="align-top">
                <td className="px-4 py-4 text-slate-600">{formatDateTime(log.createdAt)}</td>
                <td className="px-4 py-4">
                  <div className="font-medium text-slate-950">{log.actorName ?? "Unknown user"}</div>
                  <div className="text-slate-500">{log.actorEmail ?? "—"}</div>
                </td>
                <td className="px-4 py-4 text-slate-700">{auditActionLabels[log.action]}</td>
                <td className="px-4 py-4">
                  <div className="font-medium text-slate-950">{log.targetName ?? "—"}</div>
                  <div className="text-slate-500">{log.targetEmail ?? "—"}</div>
                </td>
                <td className="px-4 py-4 text-slate-600">{log.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {logs.length === 0 ? (
          <div className="border-t border-slate-200 px-4 py-8 text-center text-slate-500">
            No audit logs match the selected filters.
          </div>
        ) : null}
      </div>
    </div>
  );
}
