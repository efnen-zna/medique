import { config } from "dotenv";
import { z } from "zod";
config({ path: [".env.local", ".env"], quiet: true });

async function main() {
  const [role, name, email, hospitalId, ...other] = process.argv.slice(2);
  const valid = z
    .object({
      role: z.enum(["super_admin", "hospital_admin", "doctor"]),
      name: z.string().trim().min(1).max(255),
      email: z.email().max(255).toLowerCase(),
      hospital: z.coerce.number().int().positive().optional(),
    })
    .safeParse({ role, name, email, hospital: hospitalId });
  if (
    !valid.success ||
    other.length ||
    (role === "super_admin") !== (hospitalId === undefined)
  ) {
    throw new Error(
      "Usage: pnpm staff:create <super_admin|hospital_admin|doctor> <name> <email> [hospital ID for hospital staff]",
    );
  }
  const { db } = await import("../src/db");
  const { provision } = await import("../src/lib/provision");
  const data = valid.data;
  try {
    const result = await provision(
      { name: data.name, email: data.email },
      data.role === "super_admin"
        ? { role: data.role }
        : { role: data.role, hospital: data.hospital! },
    );
    if (!result) throw Error("Hospital unavailable");
    console.log(
      "Staff account created. Save the password privately now.\n" +
        result.password,
    );
  } catch {
    throw new Error(
      "Account creation failed. Check the database, migrations, unique email and active hospital ID.",
    );
  } finally {
    await db.$client.end();
  }
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
