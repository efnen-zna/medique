import { and, eq, count } from "drizzle-orm";
import { db } from "@/db";
import { departments, assignments } from "@/db/schema";

export function departmentList(hospital: number) {
  return db
    .select({
      id: departments.id,
      name: departments.name,
      assigned: count(assignments.doctor),
    })
    .from(departments)
    .leftJoin(
      assignments,
      and(
        eq(assignments.hospital, hospital),
        eq(assignments.department, departments.id),
      ),
    )
    .where(eq(departments.hospital, hospital))
    .groupBy(departments.id)
    .orderBy(departments.name);
}
