import { prisma } from "../../lib/prisma.js";
import type {
  TicketPriority,
  TicketStatus
} from "../../generated/prisma/client.js";

export interface CreateTicketInput {
  title: string;
  description: string;
  priority: TicketPriority;
}

export interface GetTicketsInput {
  page: number;
  limit: number;
  status?: TicketStatus;
  priority?: TicketPriority;
  assigneeId?: number;
  reporterId?: number;
}

export const createTicket = async (
  input: CreateTicketInput,
  reporterId: number
) => {
  return prisma.ticket.create({
    data: {
      title: input.title,
      description: input.description,
      priority: input.priority,
      reporterId
    },
    include: {
      reporter: true,
      assignee: true,
      comments: {
        include: {
          author: true
        }
      }
    }
  });
};

export const getTicketById = async (id: number) => {
  return prisma.ticket.findUnique({
    where: {
      id
    },
    include: {
      reporter: true,
      assignee: true,
      comments: {
        include: {
          author: true
        }
      }
    }
  });
};

export const getTickets = async (input: GetTicketsInput) => {
  const {
    page,
    limit,
    status,
    priority,
    assigneeId,
    reporterId
  } = input;

  const where = {
    ...(status !== undefined && {
      status
    }),
    ...(priority !== undefined && {
      priority
    }),
    ...(assigneeId !== undefined && {
      assigneeId
    }),
    ...(reporterId !== undefined && {
      reporterId
    })
  };

  const skip = (page - 1) * limit;

  const [tickets, total] = await Promise.all([
    prisma.ticket.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc"
      },
      include: {
        reporter: true,
        assignee: true,
        comments: {
          include: {
            author: true
          }
        }
      }
    }),

    prisma.ticket.count({
      where
    })
  ]);

  return {
    items: tickets,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit)
  };
};

export const assignTicket = async (
  ticketId: number,
  assigneeId: number
) => {
  return prisma.ticket.update({
    where: {
      id: ticketId
    },
    data: {
      assigneeId
    },
    include: {
      reporter: true,
      assignee: true,
      comments: {
        include: {
          author: true
        }
      }
    }
  });
};

export const updateTicketStatus = async (
  ticketId: number,
  status: TicketStatus,
  firstResponseAt?: Date,
  resolvedAt?: Date
) => {
  return prisma.ticket.update({
    where: {
      id: ticketId
    },
    data: {
      status,
      ...(firstResponseAt !== undefined && {
        firstResponseAt
      }),
      ...(resolvedAt !== undefined && {
        resolvedAt
      })
    },
    include: {
      reporter: true,
      assignee: true,
      comments: {
        include: {
          author: true
        }
      }
    }
  });
};

export const addComment = async (
  ticketId: number,
  authorId: number,
  content: string
) => {
  return prisma.comment.create({
    data: {
      ticketId,
      authorId,
      content
    },
    include: {
      author: true
    }
  });
};