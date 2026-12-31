import { config } from "dotenv";
import { randomBytes, randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { z } from "zod";
import {
  authAccounts,
  authUsers,
  users,
  members,
  platformAdmins,
} from "../src/db/schema";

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
  const password = randomBytes(24).toString("base64url");
  const hash = await hashPassword(password);
  const id = randomUUID();
  const profile = { name: valid.data.name, email: valid.data.email };
  try {
    await db.transaction(async (tx) => {
      await tx.insert(authUsers).values({ id, ...profile });
      await tx
        .insert(authAccounts)
        .values({
          id: randomUUID(),
          userId: id,
          accountId: id,
          providerId: "credential",
          password: hash,
        });
      // The legacy column is required. Only Better Auth holds the password hash.
      const [staff] = await tx
        .insert(users)
        .values({ ...profile, authId: id, password: "!", role: "staff" })
        .returning({ id: users.id });
      if (valid.data.role === "super_admin")
        await tx.insert(platformAdmins).values({ user: staff.id });
      else
        await tx
          .insert(members)
          .values({
            user: staff.id,
            hospital: valid.data.hospital!,
            role: valid.data.role,
          });
    });
    console.log(
      "Staff account created. Save the password privately now.\n" + password,
    );
  } catch {
    throw new Error(
      "Account creation failed. Check the database, migrations, unique email and hospital ID.",
    );
  } finally {
    await db.$client.end();
  }
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
