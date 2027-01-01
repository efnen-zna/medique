import { config } from "dotenv";
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { databaseUrls } from "../src/db/connection.mjs";

config({ path: [".env.local", ".env"], quiet: true });
const { runtime, migration, neon } = databaseUrls(process.env);
const provider = neon ? "Neon" : "PostgreSQL";
const ping = process.argv.includes("--ping");
const expected = [
  "auth_users",
  "auth_sessions",
  "auth_accounts",
  "auth_verifications",
  "hospitals",
  "platform_admins",
  "doctor_assignments",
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
async function check(url, label, verifyTables) {
  const client = new pg.Client({
    connectionString: url,
    connectionTimeoutMillis: 12000,
    query_timeout: 10000,
  });
  try {
    await client.connect();
    const db = drizzle(client);
    await db.execute(sql`select 1`);
    console.log(
      provider + " " + label + " connection verified through Drizzle.",
    );
    if (verifyTables) {
      const result = await db.execute(
        sql`select table_name from information_schema.tables where table_schema='public' and table_type='BASE TABLE'`,
      );
      const missing = expected.filter(
        (name) => !result.rows.some((row) => row.table_name === name),
      );
      if (missing.length) {
        console.error("Missing tables", missing);
        process.exitCode = 1;
      } else {
        const fields = await db.execute(
          sql`select column_name from information_schema.columns where table_schema='public' and table_name='hospitals'`,
        );
        const required = [
          "registration_number",
          "phone",
          "email",
          "city",
          "state",
          "active",
          "version",
        ];
        if (
          !required.every((column) =>
            fields.rows.some((row) => row.column_name === column),
          )
        ) {
          console.error(
            "Hospital onboarding columns missing. Verify the database branch and apply migration 0004.",
          );
          process.exitCode = 1;
        } else
          console.log(
            "All " +
              expected.length +
              " Medique tables and hospital onboarding columns found.",
          );
      }
    }
  } catch (error) {
    console.error(
      label + " connection or query failed",
      error.code || "Check configuration and network access.",
    );
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}
await check(runtime, "app", !ping);
if (ping && migration !== runtime) await check(migration, "migration", false);
