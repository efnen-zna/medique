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
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "./user.schema";
export const hospitals = pgTable(
  "hospitals",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    address: text("address"),
    reminderAt: integer("reminder_at").notNull().default(5),
  },
  (t) => [check("positive_threshold", sql`${t.reminderAt}>0`)],
);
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
