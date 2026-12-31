import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import {
  authUsers,
  authAccounts,
  authSessions,
  authVerifications,
} from "@/db/schema";

function configureAuth() {
  const secret = process.env.BETTER_AUTH_SECRET?.trim();
  const baseURL = process.env.BETTER_AUTH_URL;
  if (!secret || secret.length < 32 || !baseURL)
    throw new Error(
      "Missing Medique authentication configuration. Run pnpm auth:setup locally.",
    );
  const url = new URL(baseURL);
  if (
    url.origin !== baseURL ||
    (url.protocol !== "https:" &&
      !["localhost", "127.0.0.1"].includes(url.hostname))
  )
    throw new Error(
      "BETTER_AUTH_URL must be an HTTPS origin or a local development origin.",
    );

  return betterAuth({
    appName: "Medique",
    secret,
    baseURL,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: authUsers,
        session: authSessions,
        account: authAccounts,
        verification: authVerifications,
      },
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 12,
    },
    advanced: {
      useSecureCookies: url.protocol === "https:",
      cookiePrefix: "medique",
    },
    rateLimit: {
      enabled: true,
      customRules: { "/sign-in/email": { window: 60, max: 5 } },
    },
  });
}

let instance: ReturnType<typeof configureAuth> | undefined;
export function getAuth() {
  return (instance ??= configureAuth());
}
