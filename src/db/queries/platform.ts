import { count, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { hospitals, members } from "@/db/schema";

export async function platformSummary() {
  const [summary] = await db
    .select({
      total: count(),
      active: sql<number>`count(*) filter (where ${hospitals.active})`.mapWith(
        Number,
      ),
      unstaffed:
        sql<number>`count(*) filter (where ${hospitals.active} and not exists (
      select 1 from ${members} where ${members.hospital}=${hospitals.id} and ${members.role}='hospital_admin'
    ))`.mapWith(Number),
    })
    .from(hospitals);
  return summary;
}

export async function hospitalRows() {
  const staff = db
    .select({ hospital: members.hospital, admins: count().as("admins") })
    .from(members)
    .where(eq(members.role, "hospital_admin"))
    .groupBy(members.hospital)
    .as("staff");
  return db
    .select({ hospital: hospitals, admins: staff.admins })
    .from(hospitals)
    .leftJoin(staff, eq(hospitals.id, staff.hospital))
    .orderBy(desc(hospitals.id));
}
