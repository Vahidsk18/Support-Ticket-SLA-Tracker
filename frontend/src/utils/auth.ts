export type UserRole = "REPORTER" | "AGENT";

export interface JwtPayload {
  id: string | number;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

/**
 * Get JWT token from localStorage
 */
export const getToken = (): string | null => {
  return localStorage.getItem("token");
};

/**
 * Decode JWT payload
 */
export const getCurrentUser = (): JwtPayload | null => {
  const token = getToken();

  if (!token) {
    return null;
  }

  try {
    const parts = token.split(".");

    if (parts.length !== 3) {
      return null;
    }

    const base64 = parts[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    // Handle missing base64 padding
    const paddedBase64 =
      base64 + "=".repeat((4 - (base64.length % 4)) % 4);

    const decoded = JSON.parse(
      atob(paddedBase64)
    ) as JwtPayload;

    return decoded;
  } catch (error) {
    console.error("Failed to decode JWT:", error);
    return null;
  }
};

/**
 * Get logged-in user's role
 */
export const getUserRole = (): UserRole | null => {
  const user = getCurrentUser();

  if (!user) {
    return null;
  }

  if (
    user.role !== "REPORTER" &&
    user.role !== "AGENT"
  ) {
    return null;
  }

  return user.role;
};

/**
 * Check authentication
 */
export const isAuthenticated = (): boolean => {
  return getToken() !== null;
};

/**
 * Logout
 */
export const logout = (): void => {
  localStorage.removeItem("token");
};