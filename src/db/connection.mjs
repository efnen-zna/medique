// This module is shared by Next.js, Drizzle Kit and the read-only database checks.
// Never include a URL or raw parser exception in an error message.
function parse(value, key) {
  if (!value)
    throw new Error("Set " + key + " in the server environment or .env.local.");
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Invalid " + key + " PostgreSQL URL.");
  }
  if (
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    !url.hostname ||
    url.pathname.length < 2
  )
    throw new Error(key + " must specify a PostgreSQL host and database.");
  if (isNeon(url)) {
    const ssl = url.searchParams.get("sslmode");
    if (!ssl) url.searchParams.set("sslmode", "require");
    else if (!["require", "verify-ca", "verify-full"].includes(ssl))
      throw new Error("Use the TLS settings supplied by Neon.");
  }
  return url;
}
const isNeon = (url) => url.hostname.endsWith(".neon.tech");
const endpoint = (url) =>
  isNeon(url) ? url.hostname.replace(/-pooler\./, ".") : url.hostname;
export function databaseUrls(env) {
  const app = parse(env.DATABASE_URL, "DATABASE_URL");
  const direct = env.DATABASE_URL_UNPOOLED
    ? parse(env.DATABASE_URL_UNPOOLED, "DATABASE_URL_UNPOOLED")
    : new URL(app);
  if (!env.DATABASE_URL_UNPOOLED) direct.hostname = endpoint(app);
  if (isNeon(app) || isNeon(direct)) {
    if (direct.hostname !== endpoint(app) || direct.pathname !== app.pathname)
      throw new Error(
        "Use the same Neon branch and database for both URLs, with pooling off for migrations.",
      );
  }
  return { runtime: app.href, migration: direct.href, neon: isNeon(app) };
}
