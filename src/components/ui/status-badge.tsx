type StatusBadgeProps = {
  status: "scheduled" | "cancelled";
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const className =
    status === "cancelled"
      ? "bg-rose-100 text-rose-700 ring-rose-200"
      : "bg-emerald-100 text-emerald-700 ring-emerald-200";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${className}`}>
      {status}
    </span>
  );
}
