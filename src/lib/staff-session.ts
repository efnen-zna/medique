import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "./auth";

// Always verify the signed cookie and the backing session row on the server.
export async function currentSession() {
  return getAuth().api.getSession({
    headers: await headers(),
    query: { disableCookieCache: true, disableRefresh: true },
  });
}
export async function requireSession() {
  const session = await currentSession();
  if (!session) redirect("/login");
  return session;
}
