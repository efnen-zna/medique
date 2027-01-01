import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  assignments,
  departments,
  patients,
  sessions,
  tickets,
  users,
} from "@/db/schema";
import type { Workspace } from "@/types/role.types";
import { canView } from "@/types/role.types";

type HospitalWorkspace = Extract<Workspace, { hospital: number }>;

export async function listDoctors(scope: HospitalWorkspace) {
  return db
    .select({
      doctor: users.name,
      department: departments.name,
      room: sql<string>`coalesce(${sessions.room},${assignments.defaultRoom})`,
      feePaise: sql<number>`coalesce(${sessions.fee},${assignments.defaultFee})`,
      available: sql<boolean>`coalesce(${sessions.status}='open',false)`,
      sessionStatus: sessions.status,
    })
    .from(assignments)
    .innerJoin(users, eq(users.id, assignments.doctor))
    .innerJoin(
      departments,
      and(
        eq(departments.id, assignments.department),
        eq(departments.hospital, scope.hospital),
      ),
    )
    .leftJoin(
      sessions,
      and(
        eq(sessions.hospital, scope.hospital),
        eq(sessions.department, assignments.department),
        eq(sessions.doctor, assignments.doctor),
        sql`${sessions.day}=(now() at time zone 'Asia/Kolkata')::date`,
        sql`${sessions.start}<=(now() at time zone 'Asia/Kolkata')::time and ${sessions.end}>(now() at time zone 'Asia/Kolkata')::time`,
        sql`${sessions.status}<>'closed'`,
      ),
    )
    .where(
      and(
        eq(assignments.hospital, scope.hospital),
        eq(assignments.active, true),
        scope.role === "doctor"
          ? eq(assignments.doctor, scope.user)
          : undefined,
      ),
    )
    .orderBy(users.name, departments.name);
}

export async function listQueue(scope: HospitalWorkspace) {
  return db
    .select({
      token: sql<string>`concat(${sessions.prefix}, ${tickets.token})`,
      doctor: users.name,
      room: sessions.room,
      status: tickets.status,
    })
    .from(tickets)
    .innerJoin(
      sessions,
      and(
        eq(sessions.id, tickets.session),
        eq(sessions.hospital, scope.hospital),
      ),
    )
    .innerJoin(
      assignments,
      and(
        eq(assignments.doctor, sessions.doctor),
        eq(assignments.department, sessions.department),
        eq(assignments.hospital, scope.hospital),
        scope.role === "doctor" ? eq(assignments.active, true) : undefined,
      ),
    )
    .innerJoin(users, eq(users.id, sessions.doctor))
    .where(
      and(
        eq(tickets.hospital, scope.hospital),
        eq(sessions.day, sql`(now() at time zone 'Asia/Kolkata')::date`),
        scope.role === "doctor" ? eq(sessions.doctor, scope.user) : undefined,
      ),
    )
    .orderBy(sessions.start, sessions.id, asc(tickets.position));
}

export async function staffTable(scope: HospitalWorkspace, view: string) {
  if (!canView(scope, view)) throw new Error("Access denied");
  if (view === "patients" && scope.role === "hospital_admin") {
    const rows = await db
      .select({
        name: patients.name,
        phone: patients.phone,
        language: patients.language,
      })
      .from(patients)
      .where(eq(patients.hospital, scope.hospital))
      .orderBy(patients.name)
      .limit(100);
    return {
      columns: ["Patient", "Phone", "Language"],
      rows: rows.map((r) => [r.name, r.phone ?? "—", r.language ?? "—"]),
      empty: "No patients registered here.",
      note: "Showing up to 100 patients in alphabetical order.",
    };
  }
  const queue = await listQueue(scope);
  if (view === "overview") {
    const statuses = [
      "waiting",
      "called",
      "consulting",
      "missed",
      "completed",
      "cancelled",
    ];
    return {
      columns: ["Today’s activity", "Tokens"],
      rows: statuses.map((status) => [
        status,
        queue.filter((r) => r.status === status).length,
      ]),
      empty: "",
    };
  }
  const visible =
    view === "display"
      ? queue.filter((r) =>
          ["waiting", "called", "consulting"].includes(r.status),
        )
      : queue;
  return {
    columns: ["Token", "Doctor", "Room", "Status"],
    rows: visible.map((r) => [r.token, r.doctor, r.room, r.status]),
    empty: "No tokens in this queue today.",
    note: "Today · Refresh to see the latest queue.",
  };
}
