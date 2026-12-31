import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { parse } from "dotenv";

const file = ".env.local";
let text = existsSync(file) ? readFileSync(file, "utf8") : "";
const local = parse(text);
const defaults = {
  BETTER_AUTH_URL: "http://localhost:3000",
  BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
};
for (const [key, value] of Object.entries(defaults)) {
  if (local[key]?.trim() || process.env[key]?.trim()) continue;
  text += "\n" + key + "=" + value + "\n";
}
if (parse(text).BETTER_AUTH_SECRET?.trim().length < 32) {
  throw new Error(
    "Existing BETTER_AUTH_SECRET is too short. Replace it in .env.local.",
  );
}
writeFileSync(file, text, { mode: 0o600 });
console.log("Local authentication configured. Keep .env.local private.");
