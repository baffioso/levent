"use client";

import { useActionState } from "react";

import { LocationPickerMap } from "@/components/maps/location-picker-map";
import { SubmitButton } from "@/components/ui/submit-button";
import { INITIAL_FORM_STATE, type FormState } from "@/lib/action-state";

type EventFormValues = {
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  locationName: string;
  locationAddress: string;
  locationNotes: string;
  locationLatitude?: number | null;
  locationLongitude?: number | null;
  hostUserId?: string | null;
  status: "scheduled" | "cancelled";
};

type EventFormProps = {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  values: EventFormValues;
  hostOptions: Array<{ id: string; name: string; email: string }>;
};

export function EventForm({ action, submitLabel, values, hostOptions }: EventFormProps) {
  const [state, formAction] = useActionState(action, INITIAL_FORM_STATE);

  return (
    <form action={formAction} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <label htmlFor="title" className="text-sm font-medium text-slate-700">
            Title
          </label>
          <input
            id="title"
            name="title"
            defaultValue={values.title}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
            required
          />
          {state.fieldErrors?.title ? <p className="text-sm text-rose-600">{state.fieldErrors.title[0]}</p> : null}
        </div>

        <div className="space-y-2 md:col-span-2">
          <label htmlFor="description" className="text-sm font-medium text-slate-700">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            defaultValue={values.description}
            rows={5}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
            required
          />
          {state.fieldErrors?.description ? (
            <p className="text-sm text-rose-600">{state.fieldErrors.description[0]}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="startsAt" className="text-sm font-medium text-slate-700">
            Starts at
          </label>
          <input
            id="startsAt"
            name="startsAt"
            type="datetime-local"
            defaultValue={values.startsAt}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
            required
          />
          {state.fieldErrors?.startsAt ? (
            <p className="text-sm text-rose-600">{state.fieldErrors.startsAt[0]}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="endsAt" className="text-sm font-medium text-slate-700">
            Ends at
          </label>
          <input
            id="endsAt"
            name="endsAt"
            type="datetime-local"
            defaultValue={values.endsAt}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
            required
          />
          {state.fieldErrors?.endsAt ? (
            <p className="text-sm text-rose-600">{state.fieldErrors.endsAt[0]}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="locationName" className="text-sm font-medium text-slate-700">
            Location name
          </label>
          <input
            id="locationName"
            name="locationName"
            defaultValue={values.locationName}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
            required
          />
          {state.fieldErrors?.locationName ? (
            <p className="text-sm text-rose-600">{state.fieldErrors.locationName[0]}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="locationAddress" className="text-sm font-medium text-slate-700">
            Location address
          </label>
          <input
            id="locationAddress"
            name="locationAddress"
            defaultValue={values.locationAddress}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
            required
          />
          {state.fieldErrors?.locationAddress ? (
            <p className="text-sm text-rose-600">{state.fieldErrors.locationAddress[0]}</p>
          ) : null}
        </div>

        <div className="space-y-2 md:col-span-2">
          <label htmlFor="locationNotes" className="text-sm font-medium text-slate-700">
            Location notes
          </label>
          <textarea
            id="locationNotes"
            name="locationNotes"
            defaultValue={values.locationNotes}
            rows={3}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label htmlFor="hostUserId" className="text-sm font-medium text-slate-700">
            Host
          </label>
          <select
            id="hostUserId"
            name="hostUserId"
            defaultValue={values.hostUserId ?? ""}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
          >
            <option value="">No host assigned</option>
            {hostOptions.map((host) => (
              <option key={host.id} value={host.id}>
                {host.name} ({host.email})
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500">Only users marked as hosts are shown here.</p>
          {state.fieldErrors?.hostUserId ? <p className="text-sm text-rose-600">{state.fieldErrors.hostUserId[0]}</p> : null}
        </div>

        <LocationPickerMap
          latitudeName="locationLatitude"
          longitudeName="locationLongitude"
          initialLatitude={values.locationLatitude}
          initialLongitude={values.locationLongitude}
          addressInputId="locationAddress"
          nameInputId="locationName"
        />
        {state.fieldErrors?.locationLatitude ? (
          <p className="md:col-span-2 text-sm text-rose-600">{state.fieldErrors.locationLatitude[0]}</p>
        ) : null}

        <div className="space-y-2 md:col-span-2">
          <label htmlFor="status" className="text-sm font-medium text-slate-700">
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={values.status}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
          >
            <option value="scheduled">Scheduled</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {state.error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.error}</p> : null}

      <div className="flex items-center justify-end">
        <SubmitButton pendingLabel="Saving..." className="rounded-lg bg-sky-600 px-4 py-2 font-medium text-white hover:bg-sky-700 disabled:opacity-60">
          {submitLabel}
        </SubmitButton>
      </div>
    </form>
  );
}
