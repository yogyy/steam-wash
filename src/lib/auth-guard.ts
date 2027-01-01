import { authClient } from "@/lib/auth-client";

export interface AdminSessionUser {
  id: string;
  name: string;
  email: string;
  isAdmin: true;
}

interface SessionUser {
  id?: string;
  name?: string;
  email?: string;
  isAdmin?: boolean;
}

let cachedAdminUser: AdminSessionUser | null = null;
let sessionRequest: Promise<AdminSessionUser | null> | null = null;

/** Clear the client-side session snapshot after an auth state change. */
export const invalidateAdminUser = () => {
  cachedAdminUser = null;
  sessionRequest = null;
};

/**
 * Reads the current admin session from the backend.
 *
 * Returns `null` when there is no session, the user is not an admin, or the
 * check itself fails (offline / server error). Callers can treat `null` as
 * "deny" and fail closed.
 */
export const getAdminUser = async (): Promise<AdminSessionUser | null> => {
  if (cachedAdminUser) return cachedAdminUser;
  if (sessionRequest) return sessionRequest;

  sessionRequest = readAdminUser();
  const user = await sessionRequest;
  sessionRequest = null;
  if (user) cachedAdminUser = user;
  return user;
};

const readAdminUser = async (): Promise<AdminSessionUser | null> => {
  try {
    const { data } = await authClient.getSession();
    const user = data?.user as SessionUser | undefined;

    if (!user?.id || !user.isAdmin) {
      return null;
    }

    return {
      id: user.id,
      name: user.name ?? "",
      email: user.email ?? "",
      isAdmin: true,
    };
  } catch {
    return null;
  }
};
