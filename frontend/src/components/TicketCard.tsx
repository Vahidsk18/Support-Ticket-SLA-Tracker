interface TicketCardProps {
  id: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  sla: {
    firstResponseDueAt: string;
    resolutionDueAt: string;
    firstResponseBreached: boolean;
    resolutionBreached: boolean;
  };
}

function TicketCard({
  id,
  title,
  description,
  priority,
  status,
  sla,
}: TicketCardProps) {
  const priorityStyles: Record<string, string> = {
    LOW: "bg-slate-100 text-slate-700",
    MEDIUM: "bg-blue-100 text-blue-700",
    HIGH: "bg-orange-100 text-orange-700",
    URGENT: "bg-red-100 text-red-700",
  };

  const statusStyles: Record<string, string> = {
    OPEN: "bg-emerald-100 text-emerald-700",
    IN_PROGRESS: "bg-blue-100 text-blue-700",
    RESOLVED: "bg-purple-100 text-purple-700",
    CLOSED: "bg-slate-100 text-slate-700",
  };

  const formatStatus = (value: string) => {
    return value
      .toLowerCase()
      .replace("_", " ")
      .replace(/\b\w/g, (char) =>
        char.toUpperCase()
      );
  };

  return (
    <div>
      {/* Header */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-2">
            <span className="text-xs font-medium text-slate-400">
              #{id}
            </span>
          </div>

          <h3 className="text-lg font-semibold text-slate-900">
            {title}
          </h3>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            {description}
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              priorityStyles[priority] ??
              "bg-slate-100 text-slate-700"
            }`}
          >
            {priority}
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              statusStyles[status] ??
              "bg-slate-100 text-slate-700"
            }`}
          >
            {formatStatus(status)}
          </span>
        </div>
      </div>

      {/* SLA */}

      <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            First Response SLA
          </p>

          <p
            className={`mt-1 text-sm font-semibold ${
              sla.firstResponseBreached
                ? "text-red-600"
                : "text-emerald-600"
            }`}
          >
            {sla.firstResponseBreached
              ? "Breached"
              : "Within SLA"}
          </p>
        </div>

        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Resolution SLA
          </p>

          <p
            className={`mt-1 text-sm font-semibold ${
              sla.resolutionBreached
                ? "text-red-600"
                : "text-emerald-600"
            }`}
          >
            {sla.resolutionBreached
              ? "Breached"
              : "Within SLA"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default TicketCard;