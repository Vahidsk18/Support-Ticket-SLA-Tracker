import type { YogaInitialContext } from "graphql-yoga";
import jwt from "jsonwebtoken";

export type AuthUser = {
    id: number;
    email: string;
    role: "REPORTER" | "AGENT";
};

export type GraphQLContext = {
    user: AuthUser | null;
};

export const createContext = async (
    context: YogaInitialContext
): Promise<GraphQLContext> => {

    const authHeader =
        context.request.headers.get("authorization");

    if (!authHeader) {
        return {
            user: null
        };
    }

    const token = authHeader.replace(
        /^Bearer\s+/i,
        ""
    );

    if (!token) {
        return {
            user: null
        };
    }

    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET!
        ) as {
            userId?: number;
            id?: number;
            email: string;
            role: "REPORTER" | "AGENT";
        };

        return {
            user: {
                id: decoded.userId ?? decoded.id!,
                email: decoded.email,
                role: decoded.role
            }
        };

    } catch (error) {

        console.error(
            "JWT verification failed:",
            error
        );

        return {
            user: null
        };
    }
};