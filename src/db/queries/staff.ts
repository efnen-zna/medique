import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  assignments,
  departments,
  hospitals,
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
      room: assignments.defaultRoom,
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
        eq(assignments.active, true),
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

export async function staffTable(scope: Workspace, view: string) {
  if (!canView(scope, view)) throw new Error("Access denied");
  if (scope.role === "super_admin") {
    const rows = await db
      .select({
        id: hospitals.id,
        hospital: hospitals.name,
        address: hospitals.address,
      })
      .from(hospitals)
      .orderBy(hospitals.name);
    return {
      columns: ["ID", "Hospital", "Address"],
      rows: rows.map((r) => [r.id, r.hospital, r.address ?? "—"]),
      empty: "No hospitals registered yet.",
    };
  }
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
  if (view === "staff") {
    const rows = await listDoctors(scope);
    return {
      columns: ["Doctor", "Department", "Room"],
      rows: rows.map((r) => [r.doctor, r.department, r.room]),
      empty: "No active doctor assignments.",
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
