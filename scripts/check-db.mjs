import { config } from "dotenv";
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";

config({ path: [".env.local", ".env"], quiet: true });
if (!process.env.DATABASE_URL)
  throw new Error("Set DATABASE_URL in .env.local");
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 8000,
});
try {
  await client.connect();
  const db = drizzle(client);
  const tables = [
    "hospitals",
    "hospital_members",
    "departments",
    "op_sessions",
    "op_tickets",
    "patients",
    "doctors",
    "users",
    "queue",
    "queue_events",
    "sms_notifications",
  ];
  const result = await db.execute(
    sql`select table_name from information_schema.tables where table_schema='public' and table_type='BASE TABLE'`,
  );
  const missing = tables.filter(
    (name) => !result.rows.some((row) => row.table_name === name),
  );
  if (missing.length) {
    console.error("Missing tables", missing);
    process.exitCode = 1;
  } else console.log("Drizzle connected. All 11 Medique tables found.");
} catch (error) {
  console.error(
    "Database check failed",
    error.code || "Check DATABASE_URL and network access",
  );
  process.exitCode = 1;
} finally {
  await client.end();
}
