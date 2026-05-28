import Link from "next/link";
import { notFound } from "next/navigation";

import { updateUserDetailsAction } from "@/actions/admin-user-actions";
import { EditUserForm } from "@/components/forms/edit-user-form";
import { PageHeader } from "@/components/ui/page-header";
import { getUserById } from "@/db/queries";
import { requireAdmin } from "@/lib/session";

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const user = await getUserById(id);

  if (!user) {
    notFound();
  }

  const action = updateUserDetailsAction.bind(null, user.id);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Link href="/admin/users" className="text-sm font-medium text-sky-700 hover:text-sky-800">
          ← Back to users
        </Link>
        <PageHeader
          title={`Edit user · ${user.name}`}
          description="Update the member's name and email address."
        />
      </div>

      <EditUserForm
        action={action}
        submitLabel="Save changes"
        values={{
          name: user.name,
          email: user.email,
          canHost: user.canHost,
        }}
      />
    </div>
  );
}
