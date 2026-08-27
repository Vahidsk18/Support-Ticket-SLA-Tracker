import type { TicketPriority } from "../../generated/prisma/client.js";

export interface SlaRule {
  firstResponseMinutes: number;
  resolutionMinutes: number;
}

export const SLA_RULES: Record<TicketPriority, SlaRule> = {
  LOW: {
    firstResponseMinutes: 8 * 60,
    resolutionMinutes: 48 * 60
  },

  MEDIUM: {
    firstResponseMinutes: 4 * 60,
    resolutionMinutes: 24 * 60
  },

  HIGH: {
    firstResponseMinutes: 2 * 60,
    resolutionMinutes: 8 * 60
  },

  URGENT: {
    firstResponseMinutes: 60,
    resolutionMinutes: 4 * 60
  }
};