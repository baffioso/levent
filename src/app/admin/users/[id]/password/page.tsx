import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ResetPasswordForm } from "@/components/forms/reset-password-form";
import { PageHeader } from "@/components/ui/page-header";
import { getUserById } from "@/db/queries";
import { requireAdmin } from "@/lib/session";

export default async function AdminResetPasswordPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;

  if (admin.id === id) {
    redirect("/account/password");
  }

  const user = await getUserById(id);

  if (!user) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Link href="/admin/users" className="text-sm font-medium text-sky-700 hover:text-sky-800">
          ← Back to users
        </Link>
        <PageHeader
          title={`Reset password · ${user.name}`}
          description={`Set a new password for ${user.email}. Existing sessions will be invalidated.`}
        />
      </div>

      <ResetPasswordForm userId={user.id} />
    </div>
  );
}
