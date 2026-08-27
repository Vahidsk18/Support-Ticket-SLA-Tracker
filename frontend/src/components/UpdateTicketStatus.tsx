import { useEffect, useState } from "react";
import { gql } from "graphql-request";
import { graphqlClient } from "../lib/graphql";

const UPDATE_TICKET_STATUS = gql`
  mutation UpdateTicketStatus(
    $ticketId: ID!
    $status: TicketStatus!
  ) {
    updateTicketStatus(
      ticketId: $ticketId
      status: $status
    ) {
      id
      status
      firstResponseAt
      resolvedAt
    }
  }
`;

interface UpdateTicketStatusResponse {
  updateTicketStatus: {
    id: string;
    status: string;
    firstResponseAt: string | null;
    resolvedAt: string | null;
  };
}

interface UpdateTicketStatusProps {
  ticketId: string;
  currentStatus: string;
  onStatusUpdated: () => void;
}

function UpdateTicketStatus({
  ticketId,
  currentStatus,
  onStatusUpdated,
}: UpdateTicketStatusProps) {
  const [status, setStatus] = useState(currentStatus);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setStatus(currentStatus);
  }, [currentStatus]);

  const handleUpdate = async () => {
    if (status === currentStatus) {
      setMessage("Select a different status.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      await graphqlClient.request<UpdateTicketStatusResponse>(
        UPDATE_TICKET_STATUS,
        {
          ticketId,
          status,
        }
      );

      setMessage("Ticket status updated successfully.");

      onStatusUpdated();
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "Failed to update ticket status"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold text-slate-900">
        Update Status
      </h3>

      <div className="flex gap-3">
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setMessage("");
          }}
          disabled={loading}
          className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="OPEN">OPEN</option>

          <option value="IN_PROGRESS">
            IN_PROGRESS
          </option>

          <option value="RESOLVED">
            RESOLVED
          </option>

          <option value="CLOSED">
            CLOSED
          </option>
        </select>

        <button
          type="button"
          onClick={handleUpdate}
          disabled={loading || status === currentStatus}
          className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Updating..." : "Update Status"}
        </button>
      </div>

      {message && (
        <p
          className={`mt-3 text-sm ${
            message.includes("successfully")
              ? "text-green-600"
              : "text-red-600"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}

export default UpdateTicketStatus;