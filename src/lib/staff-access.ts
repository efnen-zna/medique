import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { hospitals, users, members, platformAdmins } from "@/db/schema";
import type { Workspace } from "@/types/role.types";

export async function getWorkspaces(authId: string): Promise<Workspace[]> {
  const [staff] = await db
    .select({ id: users.id, platform: platformAdmins.user })
    .from(users)
    .leftJoin(platformAdmins, eq(platformAdmins.user, users.id))
    .where(eq(users.authId, authId));
  if (!staff) return [];
  const access: Workspace[] = [];
  if (staff.platform !== null)
    access.push({
      role: "super_admin",
      user: staff.id,
      hospital: null,
      name: "Medique",
    });
  const rows = await db
    .select({
      hospital: members.hospital,
      name: hospitals.name,
      role: members.role,
    })
    .from(members)
    .innerJoin(hospitals, eq(hospitals.id, members.hospital))
    .where(and(eq(members.user, staff.id), eq(hospitals.active, true)))
    .orderBy(hospitals.name, members.hospital);
  for (const row of rows) {
    if (row.role === "doctor" || row.role === "hospital_admin")
      access.push({ ...row, role: row.role, user: staff.id });
  }
  return access;
}
