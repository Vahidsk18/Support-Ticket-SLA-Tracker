import { useEffect, useState } from "react";
import { gql } from "graphql-request";

import { authRequest } from "../lib/graphql";

import CreateTicket from "../components/CreateTicket";
import TicketFilters from "../components/tickets/TicketFilters";
import TicketList from "../components/tickets/TicketList";
import TicketPagination from "../components/tickets/TicketPagination";
import type { UserRole } from "../utils/auth";


const GET_TICKETS = gql`
  query GetTickets(
    $page: Int!
    $limit: Int!
    $status: TicketStatus
    $priority: TicketPriority
  ) {
    tickets(
      page: $page
      limit: $limit
      status: $status
      priority: $priority
    ) {
      items {
        id
        title
        description
        priority
        status
        sla {
          firstResponseDueAt
          resolutionDueAt
          firstResponseBreached
          resolutionBreached
        }
      }
      total
      page
      limit
      totalPages
    }
  }
`;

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

interface TicketsResponse {
  tickets: {
    items: Ticket[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface TicketsPageProps {
  onViewTicket: (ticketId: string) => void;
  role: UserRole;
}
function TicketsPage({
  onViewTicket,
   role: _role,
}: TicketsPageProps) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  const [page, setPage] = useState(1);

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);

  const limit = 10;

  useEffect(() => {
    const loadTickets = async () => {
      try {
        setLoading(true);
        setError(null);

        const variables: {
          page: number;
          limit: number;
          status?: string;
          priority?: string;
        } = {
          page,
          limit,
        };

        if (status) {
          variables.status = status;
        }

        if (priority) {
          variables.priority = priority;
        }

        const data =
          await authRequest<TicketsResponse>(
            GET_TICKETS,
            variables
          );

        setTickets(data.tickets.items);
        setTotal(data.tickets.total);
        setTotalPages(data.tickets.totalPages);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load tickets"
        );

        setTickets([]);
        setTotal(0);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    };

    loadTickets();
  }, [status, priority, page]);

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  const handlePriorityChange = (value: string) => {
    setPriority(value);
    setPage(1);
  };

  const clearFilters = () => {
    setStatus("");
    setPriority("");
    setPage(1);
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Tickets
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage and track customer support requests.
        </p>
      </div>

      {/* Create Ticket */}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold text-slate-900">
          Create Ticket
        </h2>

        <CreateTicket />
      </div>

      {/* Filters */}

      <TicketFilters
        status={status}
        priority={priority}
        onStatusChange={handleStatusChange}
        onPriorityChange={handlePriorityChange}
        onClear={clearFilters}
      />

      {/* Ticket List */}

      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              All Tickets
            </h2>

            <p className="text-sm text-slate-500">
              {total} total ticket
              {total !== 1 ? "s" : ""}
            </p>
          </div>

          <span className="text-sm text-slate-500">
            Page {page} of {totalPages}
          </span>
        </div>

        {/* Error */}

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Loading */}

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm text-slate-500">
              Loading tickets...
            </p>
          </div>
        ) : (
          <TicketList
            tickets={tickets}
            onViewDetails={onViewTicket}
          />
        )}
      </div>

      {/* Pagination */}

      {!loading && tickets.length > 0 && (
        <TicketPagination
          page={page}
          totalPages={totalPages}
          onPrevious={() =>
            setPage((current) => current - 1)
          }
          onNext={() =>
            setPage((current) => current + 1)
          }
        />
      )}
    </div>
  );
}

export default TicketsPage;