"use client";

import { useActionState } from "react";

import { LocationPickerMap } from "@/components/maps/location-picker-map";
import { SubmitButton } from "@/components/ui/submit-button";
import { INITIAL_FORM_STATE, type FormState } from "@/lib/action-state";
import { WEEKDAY_OPTIONS } from "@/lib/recurrence";

type SeriesFormValues = {
  title: string;
  description: string;
  weekday: number;
  startTime: string;
  endTime: string;
  locationName: string;
  locationAddress: string;
  locationNotes: string;
  locationLatitude?: number | null;
  locationLongitude?: number | null;
  hostUserId?: string | null;
  startDate: string;
  endDate: string;
};

type SeriesFormProps = {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  values: SeriesFormValues;
  hostOptions: Array<{ id: string; name: string; email: string }>;
};

export function SeriesForm({ action, submitLabel, values, hostOptions }: SeriesFormProps) {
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
            rows={4}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
            required
          />
          {state.fieldErrors?.description ? (
            <p className="text-sm text-rose-600">{state.fieldErrors.description[0]}</p>
          ) : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="weekday" className="text-sm font-medium text-slate-700">
            Weekday
          </label>
          <select
            id="weekday"
            name="weekday"
            defaultValue={String(values.weekday)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
          >
            {WEEKDAY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="startDate" className="text-sm font-medium text-slate-700">
            Start date
          </label>
          <input
            id="startDate"
            name="startDate"
            type="date"
            defaultValue={values.startDate}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
            required
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="endDate" className="text-sm font-medium text-slate-700">
            End date
          </label>
          <input
            id="endDate"
            name="endDate"
            type="date"
            defaultValue={values.endDate}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
            required
          />
          {state.fieldErrors?.endDate ? <p className="text-sm text-rose-600">{state.fieldErrors.endDate[0]}</p> : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="startTime" className="text-sm font-medium text-slate-700">
            Start time
          </label>
          <input
            id="startTime"
            name="startTime"
            type="time"
            defaultValue={values.startTime}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
            required
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="endTime" className="text-sm font-medium text-slate-700">
            End time
          </label>
          <input
            id="endTime"
            name="endTime"
            type="time"
            defaultValue={values.endTime}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
            required
          />
          {state.fieldErrors?.endTime ? <p className="text-sm text-rose-600">{state.fieldErrors.endTime[0]}</p> : null}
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
            Default host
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
          <p className="text-xs text-slate-500">This host will be copied to generated event occurrences.</p>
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
