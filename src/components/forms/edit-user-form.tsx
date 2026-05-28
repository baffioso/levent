"use client";

import { useActionState } from "react";

import { SubmitButton } from "@/components/ui/submit-button";
import { INITIAL_FORM_STATE, type FormState } from "@/lib/action-state";

type EditUserFormValues = {
  name: string;
  email: string;
  canHost: boolean;
};

type EditUserFormProps = {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  values: EditUserFormValues;
  showHostField?: boolean;
};

export function EditUserForm({ action, submitLabel, values, showHostField = true }: EditUserFormProps) {
  const [state, formAction] = useActionState(action, INITIAL_FORM_STATE);

  return (
    <form action={formAction} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium text-slate-700">
            Full name
          </label>
          <input
            id="name"
            name="name"
            defaultValue={values.name}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
            required
          />
          {state.fieldErrors?.name ? <p className="text-sm text-rose-600">{state.fieldErrors.name[0]}</p> : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            defaultValue={values.email}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
            required
          />
          {state.fieldErrors?.email ? <p className="text-sm text-rose-600">{state.fieldErrors.email[0]}</p> : null}
        </div>

        {showHostField ? (
          <label className="flex items-start gap-3 rounded-lg border border-slate-300 px-4 py-3 md:col-span-2">
            <input
              name="canHost"
              type="checkbox"
              defaultChecked={values.canHost}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span>
              <span className="block text-sm font-medium text-slate-700">Can be selected as host</span>
              <span className="block text-sm text-slate-500">Hosts can be assigned to events and recurring series.</span>
            </span>
          </label>
        ) : null}
      </div>

      {state.error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.error}</p> : null}
      {state.success ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{state.success}</p> : null}

      <div className="flex items-center justify-end">
        <SubmitButton pendingLabel="Saving..." className="rounded-lg bg-sky-600 px-4 py-2 font-medium text-white hover:bg-sky-700 disabled:opacity-60">
          {submitLabel}
        </SubmitButton>
      </div>
    </form>
  );
}
