import { attendEventAction, cancelAttendanceAction } from "@/actions/attendance-actions";
import { SubmitButton } from "@/components/ui/submit-button";

type AttendanceFormProps = {
  eventId: string;
  attending: boolean;
};

export function AttendanceForm({ eventId, attending }: AttendanceFormProps) {
  const action = attending ? cancelAttendanceAction.bind(null, eventId) : attendEventAction.bind(null, eventId);

  return (
    <form action={action}>
      <SubmitButton
        pendingLabel={attending ? "Cancelling..." : "Joining..."}
        className={
          attending
            ? "rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            : "rounded-lg bg-sky-600 px-4 py-2 font-medium text-white hover:bg-sky-700 disabled:opacity-60"
        }
      >
        {attending ? "Cancel attendance" : "Attend event"}
      </SubmitButton>
    </form>
  );
}
