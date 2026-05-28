import Link from "next/link";

import { updateOwnProfileAction } from "@/actions/account-actions";
import { EditUserForm } from "@/components/forms/edit-user-form";
import { PageHeader } from "@/components/ui/page-header";
import { requireUser } from "@/lib/session";

export default async function AccountProfilePage() {
  const user = await requireUser();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Account profile"
        description="Update your name and email address."
      />

      <EditUserForm
        action={updateOwnProfileAction}
        submitLabel="Save profile"
        values={{
          name: user.name,
          email: user.email,
          canHost: false,
        }}
        showHostField={false}
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-950">Security</h2>
        <p className="mt-2 text-sm text-slate-600">
          Need to change your password too?
        </p>
        <Link
          href="/account/password"
          className="mt-4 inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Go to password settings
        </Link>
      </div>
    </div>
  );
}
