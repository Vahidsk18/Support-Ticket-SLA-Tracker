import TicketCard from "../TicketCard";

interface Ticket {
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

interface TicketListProps {
  tickets: Ticket[];
  onViewDetails: (ticketId: string) => void;
}

function TicketList({
  tickets,
  onViewDetails,
}: TicketListProps) {
  if (tickets.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <h3 className="font-semibold text-slate-900">
          No tickets found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Try changing your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {tickets.map((ticket) => (
        <div
          key={ticket.id}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
        >
          <TicketCard
            id={ticket.id}
            title={ticket.title}
            description={ticket.description}
            priority={ticket.priority}
            status={ticket.status}
            sla={ticket.sla}
          />

          <div className="mt-4 border-t border-slate-100 pt-4">
            <button
              onClick={() =>
                onViewDetails(ticket.id)
              }
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              View Details
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default TicketList;