"use client";

import { useActionState } from "react";

import { resetUserPasswordAction } from "@/actions/password-actions";
import { SubmitButton } from "@/components/ui/submit-button";
import { INITIAL_FORM_STATE } from "@/lib/action-state";

type ResetPasswordFormProps = {
  userId: string;
};

export function ResetPasswordForm({ userId }: ResetPasswordFormProps) {
  const actionWithUser = resetUserPasswordAction.bind(null, userId);
  const [state, action] = useActionState(actionWithUser, INITIAL_FORM_STATE);

  return (
    <form action={action} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="newPassword" className="text-sm font-medium text-slate-700">
            New password
          </label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
            required
          />
          {state.fieldErrors?.newPassword ? (
            <p className="text-sm text-rose-600">{state.fieldErrors.newPassword[0]}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="confirmPassword" className="text-sm font-medium text-slate-700">
            Confirm new password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
            required
          />
          {state.fieldErrors?.confirmPassword ? (
            <p className="text-sm text-rose-600">{state.fieldErrors.confirmPassword[0]}</p>
          ) : null}
        </div>
      </div>

      {state.error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.error}</p> : null}
      {state.success ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{state.success}</p> : null}

      <div className="flex items-center justify-end">
        <SubmitButton pendingLabel="Updating..." className="rounded-lg bg-sky-600 px-4 py-2 font-medium text-white hover:bg-sky-700 disabled:opacity-60">
          Reset password
        </SubmitButton>
      </div>
    </form>
  );
}
