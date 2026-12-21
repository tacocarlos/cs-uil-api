import { headers } from "next/headers";
import { cache } from "react";
import { auth } from ".";

export const getUser = cache(async () => {
  const session = await getSession();
  return session?.user;
});

export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

export const getUserRole = cache(async () => {
  const session = await getSession();
  return session?.user.role ?? "unknown";
});

/**
 * Throws unless the caller is signed in as an admin. Server actions are
 * reachable by anyone who has their ID, whatever page they sit behind, so
 * each one must check for itself.
 */
export async function requireAdmin() {
  const user = await getUser();
  if (user?.role !== "admin") {
    throw new Error("Unauthorized");
  }
  return user;
}
