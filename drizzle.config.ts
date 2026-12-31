import { config } from "dotenv";
import type { Config } from "drizzle-kit";
import { databaseUrls } from "./src/db/connection.mjs";

config({ path: [".env.local", ".env"], quiet: true });
const offline = process.argv.some((arg) =>
  ["generate", "check", "up"].includes(arg),
);
export default {
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: offline ? "" : databaseUrls(process.env).migration },
} satisfies Config;
