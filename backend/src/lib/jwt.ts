import jwt from "jsonwebtoken";

export interface JwtPayload {
  userId: number;
  role: "REPORTER" | "AGENT";
}

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error("JWT_SECRET is not configured");
}

export const generateToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, jwtSecret, {
    expiresIn: "1d"
  });
};

export const verifyToken = (token: string): JwtPayload => {
  const decoded = jwt.verify(token, jwtSecret);

  if (
    typeof decoded !== "object" ||
    decoded === null ||
    typeof decoded.userId !== "number" ||
    (decoded.role !== "REPORTER" && decoded.role !== "AGENT")
  ) {
    throw new Error("Invalid token payload");
  }

  return {
    userId: decoded.userId,
    role: decoded.role
  };
};