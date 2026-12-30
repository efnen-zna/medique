import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;
if (!connectionString)
  throw new Error("Missing DATABASE_URL. Configure .env.local.");

const runtime = globalThis as typeof globalThis & { mediquePool?: Pool };
const pool =
  runtime.mediquePool ??
  new Pool({ connectionString, max: 5, connectionTimeoutMillis: 8000 });
if (process.env.NODE_ENV !== "production") runtime.mediquePool = pool;

export const db = drizzle(pool, { schema });
