import { prisma } from "../lib/prisma.js";

export const getDashboard = async () => {
  const [
    total,
    open,
    inProgress,
    resolved,
    closed,
  ] = await Promise.all([
    prisma.ticket.count(),

    prisma.ticket.count({
      where: {
        status: "OPEN",
      },
    }),

    prisma.ticket.count({
      where: {
        status: "IN_PROGRESS",
      },
    }),

    prisma.ticket.count({
      where: {
        status: "RESOLVED",
      },
    }),

    prisma.ticket.count({
      where: {
        status: "CLOSED",
      },
    }),
  ]);

  return {
    total,
    open,
    inProgress,
    resolved,
    closed,
  };
};