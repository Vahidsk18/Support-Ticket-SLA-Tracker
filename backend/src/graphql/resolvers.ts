import { prisma } from "../lib/prisma.js";

import {
    registerUser,
    loginUser
} from "../services/auth/auth.service.js";

import {
    requireAuth,
    requireRole
} from "./auth.js";

import type { GraphQLContext } from "./context.js";

import {
    createTicket,
    getTicketById,
    getTickets,
    assignTicket,
    addComment
} from "../services/tickets/ticket.service.js";

import { calculateSla } from "../services/sla/sla.service.js";

import type {
    TicketPriority
} from "../generated/prisma/client.js";

import { getDashboard } from "../services/dashboard.service.js";


/* =========================================================
   Date Helper
========================================================= */

const toISOString = (
    value: Date | string | null | undefined
): string | null => {

    if (!value) {
        return null;
    }

    if (value instanceof Date) {
        return value.toISOString();
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return date.toISOString();
};


/* =========================================================
   Comment Date Helper
========================================================= */

const serializeComment = (comment: any) => {

    if (!comment) {
        return comment;
    }

    return {
        ...comment,

        createdAt: toISOString(
            comment.createdAt
        )
    };
};


/* =========================================================
   SLA Date Helper
========================================================= */

const serializeSla = (sla: any) => {

    if (!sla) {
        return sla;
    }

    return {
        ...sla,

        firstResponseDueAt:
            toISOString(
                sla.firstResponseDueAt
            ),

        resolutionDueAt:
            toISOString(
                sla.resolutionDueAt
            )
    };
};


/* =========================================================
   Resolvers
========================================================= */

export const resolvers = {

    /* =======================================================
       Query
    ======================================================= */

    Query: {

        /* ---------------------------------------------------
           Users
        --------------------------------------------------- */

        users: async () => {

            return prisma.user.findMany();

        },


        /* ---------------------------------------------------
           Me
        --------------------------------------------------- */

        me: async (
            _parent: unknown,
            _args: unknown,
            context: GraphQLContext
        ) => {

            requireAuth(context);

            return prisma.user.findUnique({
                where: {
                    id: context.user!.id
                }
            });

        },


        /* ---------------------------------------------------
           Agent Only
        --------------------------------------------------- */

        agentOnly: (
            _parent: unknown,
            _args: unknown,
            context: GraphQLContext
        ) => {

            requireRole(
                context,
                "AGENT"
            );

            return "Welcome Agent";

        },


        /* ---------------------------------------------------
           Single Ticket
        --------------------------------------------------- */

        ticket: async (
            _parent: unknown,
            args: {
                id: string;
            },
            context: GraphQLContext
        ) => {

            requireAuth(context);

            const ticketId =
                Number(args.id);

            if (
                !Number.isInteger(ticketId) ||
                ticketId <= 0
            ) {
                throw new Error(
                    "Invalid ticket ID"
                );
            }

            const ticket =
                await getTicketById(ticketId);

            if (!ticket) {
                return null;
            }

            /*
             * IMPORTANT:
             *
             * Do NOT serialize dates here.
             *
             * Ticket.sla needs the original Prisma
             * Date object to calculate SLA.
             */
            return ticket;

        },


        /* ---------------------------------------------------
           Tickets
        --------------------------------------------------- */

        tickets: async (
            _parent: unknown,
            args: {
                page?: number;
                limit?: number;

                status?:
                | "OPEN"
                | "IN_PROGRESS"
                | "RESOLVED"
                | "CLOSED";

                priority?:
                | "LOW"
                | "MEDIUM"
                | "HIGH"
                | "URGENT";

                assigneeId?: string;
                reporterId?: string;
            },
            context: GraphQLContext
        ) => {

            requireAuth(context);

            const page =
                args.page ?? 1;

            const limit =
                args.limit ?? 10;


            if (page < 1) {
                throw new Error(
                    "Page must be greater than 0"
                );
            }


            if (
                limit < 1 ||
                limit > 100
            ) {
                throw new Error(
                    "Limit must be between 1 and 100"
                );
            }


            const assigneeId =
                args.assigneeId !== undefined
                    ? Number(args.assigneeId)
                    : undefined;


            const reporterId =
                args.reporterId !== undefined
                    ? Number(args.reporterId)
                    : undefined;


            if (
                assigneeId !== undefined &&
                (
                    !Number.isInteger(assigneeId) ||
                    assigneeId <= 0
                )
            ) {
                throw new Error(
                    "Invalid assignee ID"
                );
            }


            if (
                reporterId !== undefined &&
                (
                    !Number.isInteger(reporterId) ||
                    reporterId <= 0
                )
            ) {
                throw new Error(
                    "Invalid reporter ID"
                );
            }


            const result =
                await getTickets({
                    page,
                    limit,
                    status: args.status,
                    priority: args.priority,
                    assigneeId,
                    reporterId
                });


            /*
             * IMPORTANT:
             *
             * Do NOT use serializeTicketDates() here.
             *
             * The Ticket.sla resolver needs the original
             * Date object from Prisma.
             */
            return result;

        },


        /* ---------------------------------------------------
           Ticket SLA
        --------------------------------------------------- */

        ticketSla: async (
            _parent: unknown,
            args: {
                ticketId: string;
            },
            context: GraphQLContext
        ) => {

            requireAuth(context);

            const ticketId =
                Number(args.ticketId);


            if (
                !Number.isInteger(ticketId) ||
                ticketId <= 0
            ) {
                throw new Error(
                    "Invalid ticket ID"
                );
            }


            const ticket =
                await prisma.ticket.findUnique({
                    where: {
                        id: ticketId
                    }
                });


            if (!ticket) {
                throw new Error(
                    "Ticket not found"
                );
            }


            const sla =
                await calculateSla({
                    priority:
                        ticket.priority,

                    createdAt:
                        ticket.createdAt,

                    firstResponseAt:
                        ticket.firstResponseAt,

                    resolvedAt:
                        ticket.resolvedAt
                });


            return {
                firstResponseDueAt:
                    sla.firstResponseDueAt.toISOString(),

                resolutionDueAt:
                    sla.resolutionDueAt.toISOString(),

                firstResponseBreached:
                    sla.firstResponseBreached,

                resolutionBreached:
                    sla.resolutionBreached
            };

        },


        /* ---------------------------------------------------
           Dashboard
        --------------------------------------------------- */

        dashboard: async (
            _parent: unknown,
            _args: unknown,
            context: GraphQLContext
        ) => {

            requireAuth(context);

            return await getDashboard();

        }

    },


    /* =======================================================
       Ticket
    ======================================================= */

    Ticket: {

        /* ---------------------------------------------------
           SLA
        --------------------------------------------------- */

        sla: async (ticket: {
            priority: TicketPriority;
            createdAt: Date;
            firstResponseAt: Date | null;
            resolvedAt: Date | null;
        }) => {

            const sla = await calculateSla({
                priority: ticket.priority,
                createdAt: ticket.createdAt,
                firstResponseAt: ticket.firstResponseAt,
                resolvedAt: ticket.resolvedAt
            });

            return {
                firstResponseDueAt:
                    sla.firstResponseDueAt.toISOString(),

                resolutionDueAt:
                    sla.resolutionDueAt.toISOString(),

                firstResponseBreached:
                    sla.firstResponseBreached,

                resolutionBreached:
                    sla.resolutionBreached,

                firstResponseState:
                    sla.firstResponseState,

                resolutionState:
                    sla.resolutionState,

                firstResponseRemainingBusinessMinutes:
                    sla.firstResponseRemainingBusinessMinutes,

                resolutionRemainingBusinessMinutes:
                    sla.resolutionRemainingBusinessMinutes
            };
        },


        /* ---------------------------------------------------
           Created At
        --------------------------------------------------- */

        createdAt: (
            ticket: {
                createdAt: Date;
            }
        ) => {

            return toISOString(
                ticket.createdAt
            );

        },


        /* ---------------------------------------------------
           Updated At
        --------------------------------------------------- */

        updatedAt: (
            ticket: {
                updatedAt: Date;
            }
        ) => {

            return toISOString(
                ticket.updatedAt
            );

        },


        /* ---------------------------------------------------
           First Response
        --------------------------------------------------- */

        firstResponseAt: (
            ticket: {
                firstResponseAt: Date | null;
            }
        ) => {

            return toISOString(
                ticket.firstResponseAt
            );

        },


        /* ---------------------------------------------------
           Resolved
        --------------------------------------------------- */

        resolvedAt: (
            ticket: {
                resolvedAt: Date | null;
            }
        ) => {

            return toISOString(
                ticket.resolvedAt
            );

        }

    },


    /* =======================================================
       Comment
    ======================================================= */

    Comment: {

        createdAt: (
            comment: {
                createdAt: Date;
            }
        ) => {

            return toISOString(
                comment.createdAt
            );

        }

    },


    /* =======================================================
       SLA
    ======================================================= */

    SLA: {

        firstResponseDueAt: (
            sla: {
                firstResponseDueAt: Date;
            }
        ) => {

            return toISOString(
                sla.firstResponseDueAt
            );

        },


        resolutionDueAt: (
            sla: {
                resolutionDueAt: Date;
            }
        ) => {

            return toISOString(
                sla.resolutionDueAt
            );

        }

    },


    /* =======================================================
       Mutation
    ======================================================= */

    Mutation: {

        /* ---------------------------------------------------
           Register
        --------------------------------------------------- */

        register: async (
            _parent: unknown,
            args: {
                name: string;
                email: string;
                password: string;
            }
        ) => {

            return registerUser(args);

        },


        /* ---------------------------------------------------
           Login
        --------------------------------------------------- */

        login: async (
            _parent: unknown,
            args: {
                email: string;
                password: string;
            }
        ) => {

            return loginUser(args);

        },


        /* ---------------------------------------------------
           Create Ticket
        --------------------------------------------------- */

        createTicket: async (
            _parent: unknown,
            args: {
                input: {
                    title: string;
                    description: string;

                    priority:
                    | "LOW"
                    | "MEDIUM"
                    | "HIGH"
                    | "URGENT";
                };
            },
            context: GraphQLContext
        ) => {

            const user =
                requireAuth(context);


            const ticket =
                await createTicket(
                    args.input,
                    user.id
                );


            /*
             * Do NOT serialize dates here.
             *
             * GraphQL field resolvers handle them.
             */

            return ticket;

        },


        /* ---------------------------------------------------
           Assign Ticket
        --------------------------------------------------- */

        assignTicket: async (
            _parent: unknown,
            args: {
                ticketId: string;
                assigneeId: string;
            },
            context: GraphQLContext
        ) => {

            requireRole(
                context,
                "AGENT"
            );


            const ticketId =
                Number(args.ticketId);

            const assigneeId =
                Number(args.assigneeId);


            if (
                !Number.isInteger(ticketId) ||
                ticketId <= 0
            ) {
                throw new Error(
                    "Invalid ticket ID"
                );
            }


            if (
                !Number.isInteger(assigneeId) ||
                assigneeId <= 0
            ) {
                throw new Error(
                    "Invalid assignee ID"
                );
            }


            const assignee =
                await prisma.user.findUnique({
                    where: {
                        id: assigneeId
                    }
                });


            if (!assignee) {
                throw new Error(
                    "Assignee not found"
                );
            }


            if (assignee.role !== "AGENT") {
                throw new Error(
                    "Ticket can only be assigned to an agent"
                );
            }


            const ticket =
                await assignTicket(
                    ticketId,
                    assigneeId
                );


            /*
             * Keep Prisma Date objects.
             */

            return ticket;

        },


        /* ---------------------------------------------------
           Update Ticket Status
        --------------------------------------------------- */

        updateTicketStatus: async (
            _parent: unknown,
            args: {
                ticketId: string;

                status:
                | "OPEN"
                | "IN_PROGRESS"
                | "RESOLVED"
                | "CLOSED";
            },
            context: GraphQLContext
        ) => {

            requireRole(
                context,
                "AGENT"
            );


            const ticketId =
                Number(args.ticketId);


            if (
                !Number.isInteger(ticketId) ||
                ticketId <= 0
            ) {
                throw new Error(
                    "Invalid ticket ID"
                );
            }


            const ticket =
                await prisma.ticket.findUnique({
                    where: {
                        id: ticketId
                    }
                });


            if (!ticket) {
                throw new Error(
                    "Ticket not found"
                );
            }


            const now =
                new Date();


            const data: {
                status: typeof args.status;
                firstResponseAt?: Date;
                resolvedAt?: Date;
            } = {
                status: args.status
            };


            /* -----------------------------------------------
               First Response
            ------------------------------------------------ */

            if (
                ticket.firstResponseAt === null &&
                args.status !== "OPEN"
            ) {

                data.firstResponseAt =
                    now;

            }


            /* -----------------------------------------------
               Resolution
            ------------------------------------------------ */

            if (
                ticket.resolvedAt === null &&
                (
                    args.status === "RESOLVED" ||
                    args.status === "CLOSED"
                )
            ) {

                data.resolvedAt =
                    now;

            }


            const updatedTicket =
                await prisma.ticket.update({

                    where: {
                        id: ticketId
                    },

                    data

                });


            /*
             * Do NOT serialize dates here.
             */

            return updatedTicket;

        },


        /* ---------------------------------------------------
           Add Comment
        --------------------------------------------------- */

        addComment: async (
            _parent: unknown,
            args: {
                ticketId: string;
                content: string;
            },
            context: GraphQLContext
        ) => {

            const user =
                requireAuth(context);


            const ticketId =
                Number(args.ticketId);


            if (
                !Number.isInteger(ticketId) ||
                ticketId <= 0
            ) {
                throw new Error(
                    "Invalid ticket ID"
                );
            }


            const content =
                args.content.trim();


            if (!content) {
                throw new Error(
                    "Comment cannot be empty"
                );
            }


            const ticket =
                await prisma.ticket.findUnique({
                    where: {
                        id: ticketId
                    }
                });


            if (!ticket) {
                throw new Error(
                    "Ticket not found"
                );
            }


            let firstResponseAt:
                Date | undefined;


            if (
                user.role === "AGENT" &&
                ticket.firstResponseAt === null
            ) {

                firstResponseAt =
                    new Date();

            }


            if (
                firstResponseAt !== undefined
            ) {

                await prisma.ticket.update({

                    where: {
                        id: ticketId
                    },

                    data: {
                        firstResponseAt
                    }

                });

            }


            const comment =
                await addComment(
                    ticketId,
                    user.id,
                    content
                );


            return comment;

        }

    }

};