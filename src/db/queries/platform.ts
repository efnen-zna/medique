import {
  inArray,
  isNotNull,
  and,
  isNull,
  count,
  desc,
  eq,
  sql,
} from "drizzle-orm";
import { db } from "@/db";
import { hospitals, members, users } from "@/db/schema";

export async function platformSummary() {
  const [summary] = await db
    .select({
      total: count(),
      active: sql<number>`count(*) filter (where ${hospitals.active})`.mapWith(
        Number,
      ),
      unstaffed:
        sql<number>`count(*) filter (where ${hospitals.active} and not exists (
      select 1 from hospital_members m join users u on u.id=m.user_id where m.hospital_id=hospitals.id and m.role='hospital_admin' and u.auth_id is not null
    ))`.mapWith(Number),
    })
    .from(hospitals);
  return summary;
}

export async function hospitalRows(
  search: string,
  status: string,
  requestedPage: number,
) {
  const staff = db
    .select({ hospital: members.hospital, admins: count().as("admins") })
    .from(members)
    .innerJoin(users, eq(users.id, members.user))
    .where(and(eq(members.role, "hospital_admin"), isNotNull(users.authId)))
    .groupBy(members.hospital)
    .as("staff");
  const where = and(
    search
      ? sql`strpos(lower(concat_ws(' ',${hospitals.name},${hospitals.city},${hospitals.state},${hospitals.registration},${hospitals.email},${hospitals.phone})),lower(${search}))>0`
      : undefined,
    status === "all" ? undefined : eq(hospitals.active, status !== "suspended"),
    status === "unassigned" ? isNull(staff.hospital) : undefined,
  );
  const join = eq(hospitals.id, staff.hospital);
  const [{ total }] = await db
    .select({ total: count() })
    .from(hospitals)
    .leftJoin(staff, join)
    .where(where);
  const size = 10;
  const pages = Math.max(1, Math.ceil(total / size));
  const page = Math.min(requestedPage, pages);
  const rows = await db
    .select({ hospital: hospitals, admins: staff.admins })
    .from(hospitals)
    .leftJoin(staff, join)
    .where(where)
    .orderBy(desc(hospitals.id))
    .limit(size)
    .offset((page - 1) * size);
  return { rows, page, pages, total };
}

export async function adminContacts(ids: number[]) {
  if (!ids.length) return [];
  return db
    .select({
      hospital: members.hospital,
      name: users.name,
      email: users.email,
    })
    .from(members)
    .innerJoin(users, eq(users.id, members.user))
    .where(
      and(
        inArray(members.hospital, ids),
        eq(members.role, "hospital_admin"),
        isNotNull(users.authId),
      ),
    )
    .orderBy(users.name);
}
