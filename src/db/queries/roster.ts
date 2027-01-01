import { and, eq, count } from "drizzle-orm";
import { db } from "@/db";
import { departments, assignments, users, members, doctors } from "@/db/schema";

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

export function doctorList(hospital: number) {
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      license: doctors.licenseNumber,
      specialization: doctors.specialization,
    })
    .from(members)
    .innerJoin(users, eq(users.id, members.user))
    .leftJoin(doctors, eq(doctors.userId, users.id))
    .where(and(eq(members.hospital, hospital), eq(members.role, "doctor")))
    .orderBy(users.name, users.id);
}
