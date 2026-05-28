import { createUserAction } from "@/actions/admin-user-actions";
import { UserForm } from "@/components/forms/user-form";
import { PageHeader } from "@/components/ui/page-header";

export default function NewUserPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Create user"
        description="Add a new member or admin who can sign in to the club app. New users must change their password on first login. Users can also be marked as hosts."
      />

      <UserForm
        action={createUserAction}
        submitLabel="Create user"
        values={{
          name: "",
          email: "",
          role: "member",
          canHost: false,
        }}
      />
    </div>
  );
}
