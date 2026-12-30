import { config } from "dotenv";

config({ path: [".env.local", ".env"], quiet: true });
if (!process.env.DATABASE_URL && process.argv.includes("migrate")) {
  throw new Error("Set DATABASE_URL in .env.local before migrating.");
}

import type { Config } from "drizzle-kit";

export default {
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
} satisfies Config;
