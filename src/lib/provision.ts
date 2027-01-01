import { randomBytes, randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { db } from "../db";
import {
  authAccounts,
  authUsers,
  users,
  members,
  platformAdmins,
  hospitals,
} from "../db/schema";

type Grant =
  | { role: "super_admin" }
  | { role: "hospital_admin" | "doctor"; hospital: number };
type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function provision(
  profile: { name: string; email: string },
  grant: Grant,
  transaction?: Transaction,
) {
  const password = randomBytes(24).toString("base64url");
  const hash = await hashPassword(password);
  const id = randomUUID();
  const create = async (tx: Transaction) => {
    if (grant.role !== "super_admin") {
      const [target] = await tx
        .select({ active: hospitals.active })
        .from(hospitals)
        .where(eq(hospitals.id, grant.hospital))
        .for("share");
      if (!target?.active) return null;
    }
    await tx.insert(authUsers).values({ id, ...profile });
    await tx.insert(authAccounts).values({
      id: randomUUID(),
      userId: id,
      accountId: id,
      providerId: "credential",
      password: hash,
    });
    // Only Better Auth stores the hash. The legacy password column is required.
    const [staff] = await tx
      .insert(users)
      .values({ ...profile, authId: id, password: "!", role: "staff" })
      .returning({ id: users.id });
    if (grant.role === "super_admin")
      await tx.insert(platformAdmins).values({ user: staff.id });
    else
      await tx
        .insert(members)
        .values({ user: staff.id, hospital: grant.hospital, role: grant.role });
    return { email: profile.email, password, user: staff.id };
  };
  return transaction ? create(transaction) : db.transaction(create);
}
