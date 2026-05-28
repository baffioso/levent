import { generateSeriesOccurrencesAction, toggleSeriesActiveAction } from "@/actions/event-actions";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { getSeriesList } from "@/db/queries";
import { weekdayLabel } from "@/lib/recurrence";

export default async function SeriesPage() {
  const series = await getSeriesList();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Recurring series"
        description="Weekly templates that generate normal event occurrences."
        action={{ href: "/admin/series/new", label: "New series" }}
      />

      {series.length > 0 ? (
        <div className="space-y-4">
          {series.map((item) => (
            <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-semibold tracking-tight text-slate-950">{item.title}</h2>
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${item.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-700"}`}>
                      {item.active ? "active" : "paused"}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">
                    {weekdayLabel(item.weekday)} · {item.startTime}–{item.endTime}
                  </p>
                  <p className="text-sm text-slate-600">
                    {item.startDate} to {item.endDate}
                  </p>
                  {item.hostName ? <p className="text-sm text-slate-600">Host: {item.hostName}</p> : null}
                  <p className="text-sm text-slate-500">Generated events: {item.generatedCount}</p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <form action={generateSeriesOccurrencesAction.bind(null, item.id)}>
                    <SubmitButton
                      pendingLabel="Generating..."
                      className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:opacity-60"
                    >
                      Generate missing events
                    </SubmitButton>
                  </form>
                  <form action={toggleSeriesActiveAction.bind(null, item.id, !item.active)}>
                    <SubmitButton
                      pendingLabel="Saving..."
                      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                    >
                      {item.active ? "Pause series" : "Resume series"}
                    </SubmitButton>
                  </form>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
          No recurring series created yet.
        </div>
      )}
    </div>
  );
}
