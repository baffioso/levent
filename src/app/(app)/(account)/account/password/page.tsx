import { ChangePasswordForm } from "@/components/forms/change-password-form";
import { PageHeader } from "@/components/ui/page-header";
import { requireUser } from "@/lib/session";

export default async function AccountPasswordPage() {
  const user = await requireUser();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Account password"
        description="Change your own password. After saving, you will be asked to sign in again."
      />

      {user.forcePasswordChange ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          You must change your temporary password before you can continue using the app.
        </div>
      ) : null}

      <ChangePasswordForm />
    </div>
  );
}
