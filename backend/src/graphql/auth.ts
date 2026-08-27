import type { GraphQLContext } from "./context.js";

export const requireAuth = (
    context: GraphQLContext
) => {
    if (!context.user) {
        throw new Error("Authentication required");
    }

    return context.user;
};

export const requireRole = (
    context: GraphQLContext,
    role: "REPORTER" | "AGENT"
) => {
    const user = requireAuth(context);

    if (user.role !== role) {
        throw new Error("Forbidden");
    }

    return user;
};