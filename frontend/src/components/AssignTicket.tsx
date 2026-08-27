import { useEffect, useState } from "react";
import { gql } from "graphql-request";
import { graphqlClient } from "../lib/graphql";

const GET_AGENTS = gql`
  query {
    users {
      id
      name
      email
      role
    }
  }
`;

const ASSIGN_TICKET = gql`
  mutation AssignTicket(
    $ticketId: ID!
    $assigneeId: ID!
  ) {
    assignTicket(
      ticketId: $ticketId
      assigneeId: $assigneeId
    ) {
      id
      assignee {
        id
        name
        email
        role
      }
    }
  }
`;

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface UsersResponse {
  users: User[];
}

interface AssignTicketResponse {
  assignTicket: {
    id: string;
    assignee: User | null;
  };
}

interface AssignTicketProps {
  ticketId: string;
  onAssigned: () => void;
}

function AssignTicket({
  ticketId,
  onAssigned
}: AssignTicketProps) {
  const [agents, setAgents] = useState<User[]>([]);
  const [assigneeId, setAssigneeId] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadAgents = async () => {
      try {
        const data =
          await graphqlClient.request<UsersResponse>(
            GET_AGENTS
          );

        setAgents(
          data.users.filter(
            (user) => user.role === "AGENT"
          )
        );
      } catch (err) {
        setMessage(
          err instanceof Error
            ? err.message
            : "Failed to load agents"
        );
      }
    };

    loadAgents();
  }, []);

  const handleAssign = async () => {
    if (!assigneeId) {
      setMessage("Please select an agent.");
      return;
    }

    try {
      setMessage("");

      await graphqlClient.request<AssignTicketResponse>(
        ASSIGN_TICKET,
        {
          ticketId,
          assigneeId
        }
      );

      setMessage("Ticket assigned successfully.");

      onAssigned();
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "Failed to assign ticket"
      );
    }
  };

  return (
    <div>
      <h3>Assign Ticket</h3>

      <select
        value={assigneeId}
        onChange={(event) =>
          setAssigneeId(event.target.value)
        }
      >
        <option value="">
          Select an agent
        </option>

        {agents.map((agent) => (
          <option
            key={agent.id}
            value={agent.id}
          >
            {agent.name} - {agent.email}
          </option>
        ))}
      </select>

      <button onClick={handleAssign}>
        Assign
      </button>

      {message && <p>{message}</p>}
    </div>
  );
}

export default AssignTicket;