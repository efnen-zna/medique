import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  foreignKey,
  unique,
  uniqueIndex,
  check,
  index,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { sessions, members } from "./hospital.schema";
import { patients } from "./patient.schema";
const created = () =>
  timestamp("created_at", { withTimezone: true }).defaultNow().notNull();
// New registrations use tickets. Historical queue rows lack hospital ownership.
export const tickets = pgTable(
  "op_tickets",
  {
    id: serial("id").primaryKey(),
    hospital: integer("hospital_id").notNull(),
    patient: integer("patient_id").notNull(),
    session: integer("session_id").notNull(),
    registeredBy: integer("registered_by").notNull(),
    token: integer("token").notNull(),
    position: integer("position").notNull(),
    status: text("status").default("waiting").notNull(),
    fee: integer("fee_paise").notNull(),
    method: text("payment_method"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: created(),
  },
  (t) => [
    foreignKey({
      columns: [t.hospital, t.session],
      foreignColumns: [sessions.hospital, sessions.id],
    }),
    foreignKey({
      columns: [t.hospital, t.patient],
      foreignColumns: [patients.hospital, patients.id],
    }),
    foreignKey({
      columns: [t.hospital, t.registeredBy],
      foreignColumns: [members.hospital, members.user],
    }),
    unique().on(t.session, t.token),
    index("queue_order").on(t.session, t.status, t.position),
    uniqueIndex("one_consultation")
      .on(t.session)
      .where(sql`${t.status}='consulting'`),
    check(
      "ticket_values",
      sql`${t.token}>0 and ${t.position}>0 and ${t.fee}>=0 and ${t.status} in ('waiting','called','consulting','missed','completed','cancelled') and (${t.method} is null or ${t.method} in ('cash','upi','card')) and (${t.method} is null)=(${t.paidAt} is null)`,
    ),
  ],
);
export const messages = pgTable(
  "sms_notifications",
  {
    id: serial("id").primaryKey(),
    ticket: integer("ticket_id")
      .notNull()
      .references(() => tickets.id),
    kind: text("kind").notNull(),
    language: text("language").notNull(),
    status: text("status").notNull().default("pending"),
    createdAt: created(),
  },
  (t) => [
    unique().on(t.ticket, t.kind),
    check("sms_kind", sql`${t.kind} in ('confirmation','reminder')`),
  ],
);
export const events = pgTable("queue_events", {
  id: serial("id").primaryKey(),
  ticket: integer("ticket_id")
    .notNull()
    .references(() => tickets.id),
  action: text("action").notNull(),
  position: integer("position"),
  createdAt: created(),
});
