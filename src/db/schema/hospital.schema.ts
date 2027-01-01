import {
  pgTable,
  serial,
  integer,
  text,
  unique,
  date,
  time,
  foreignKey,
  check,
  primaryKey,
  boolean,
  index,
  timestamp,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { doctors } from "./doctor.schema";
import { users } from "./user.schema";
export const hospitals = pgTable(
  "hospitals",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    address: text("address"),
    city: text("city"),
    state: text("state"),
    phone: text("phone"),
    email: text("email"),
    registration: text("registration_number").unique(),
    active: boolean("active").notNull().default(true),
    version: integer("version").notNull().default(1),
    reminderAt: integer("reminder_at").notNull().default(5),
  },
  (t) => [check("positive_threshold", sql`${t.reminderAt}>0`)],
);
// Platform access never implies membership of a hospital.
export const platformAdmins = pgTable("platform_admins", {
  user: integer("user_id")
    .primaryKey()
    .references(() => users.id),
  grantedAt: timestamp("granted_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
export const members = pgTable(
  "hospital_members",
  {
    hospital: integer("hospital_id")
      .notNull()
      .references(() => hospitals.id),
    user: integer("user_id")
      .notNull()
      .references(() => users.id),
    role: text("role").notNull(),
  },
  (t) => [
    unique().on(t.hospital, t.user),
    unique("membership_role").on(t.hospital, t.user, t.role),
    check("staff_role", sql`${t.role} in ('hospital_admin','doctor')`),
  ],
);
export const departments = pgTable(
  "departments",
  {
    id: serial("id").primaryKey(),
    hospital: integer("hospital_id")
      .notNull()
      .references(() => hospitals.id),
    name: text("name").notNull(),
  },
  (t) => [unique().on(t.hospital, t.id), unique().on(t.hospital, t.name)],
);
// The existing op_sessions.doctor_id identifies a staff user (doctors.user_id).
// Keep it stable even if the profile ID differs. A doctor can serve several
// departments or hospitals without duplicating their licence and profile.
export const assignments = pgTable(
  "doctor_assignments",
  {
    hospital: integer("hospital_id").notNull(),
    doctor: integer("doctor_user_id")
      .notNull()
      .references(() => doctors.userId),
    department: integer("department_id").notNull(),
    memberRole: text("member_role").generatedAlwaysAs(sql`'doctor'::text`),
    defaultFee: integer("default_fee_paise").notNull(),
    defaultRoom: text("default_room").notNull(),
    active: boolean("active").default(true).notNull(),
  },
  (t) => [
    primaryKey({
      columns: [t.hospital, t.doctor, t.department],
      name: "doctor_assignment_pk",
    }),
    foreignKey({
      name: "assignment_doctor_membership",
      columns: [t.hospital, t.doctor, t.memberRole],
      foreignColumns: [members.hospital, members.user, members.role],
    }),
    foreignKey({
      name: "assignment_department",
      columns: [t.hospital, t.department],
      foreignColumns: [departments.hospital, departments.id],
    }),
    check(
      "assignment_defaults",
      sql`${t.defaultFee}>=0 AND btrim(${t.defaultRoom})<>''`,
    ),
    index("assignments_by_department").on(t.hospital, t.department, t.active),
  ],
);
export const sessions = pgTable(
  "op_sessions",
  {
    id: serial("id").primaryKey(),
    hospital: integer("hospital_id").notNull(),
    doctor: integer("doctor_id").notNull(),
    department: integer("department_id").notNull(),
    room: text("room").notNull(),
    day: date("day").notNull(),
    start: time("starts_at").notNull(),
    end: time("ends_at").notNull(),
    fee: integer("fee_paise").notNull(),
    prefix: text("prefix").notNull(),
    status: text("status").notNull().default("open"),
  },
  (t) => [
    unique().on(t.hospital, t.id),
    unique().on(t.hospital, t.day, t.prefix),
    foreignKey({
      name: "session_assignment",
      columns: [t.hospital, t.doctor, t.department],
      foreignColumns: [
        assignments.hospital,
        assignments.doctor,
        assignments.department,
      ],
    }),
    index("sessions_doctor_day").on(t.hospital, t.doctor, t.day, t.start),
    check(
      "session_room_and_prefix",
      sql`btrim(${t.room})<>'' AND btrim(${t.prefix})<>''`,
    ),
    foreignKey({
      columns: [t.hospital, t.doctor],
      foreignColumns: [members.hospital, members.user],
    }),
    foreignKey({
      columns: [t.hospital, t.department],
      foreignColumns: [departments.hospital, departments.id],
    }),
    check(
      "session_details",
      sql`${t.start}<${t.end} and ${t.fee}>=0 and ${t.status} in ('open','break','closed')`,
    ),
  ],
);
