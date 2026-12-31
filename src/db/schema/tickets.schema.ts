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
    // A generated constant keeps the role invariant independent of client input.
    registrarRole: text("registrar_role").generatedAlwaysAs(
      sql`'hospital_admin'::text`,
    ),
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
    foreignKey({
      name: "ticket_reception_membership",
      columns: [t.hospital, t.registeredBy, t.registrarRole],
      foreignColumns: [members.hospital, members.user, members.role],
    }),
    unique("ticket_hospital_id").on(t.hospital, t.id),
    unique().on(t.session, t.token),
    index("patient_visits").on(t.hospital, t.patient, t.createdAt),
    index("daily_op_tickets").on(t.hospital, t.createdAt),
    uniqueIndex("waiting_position")
      .on(t.session, t.position)
      .where(sql`${t.status}='waiting'`),
    uniqueIndex("one_called_ticket")
      .on(t.session)
      .where(sql`${t.status}='called'`),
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
    hospital: integer("hospital_id").notNull(),
    attempts: integer("attempts").default(0).notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    kind: text("kind").notNull(),
    language: text("language").notNull(),
    status: text("status").notNull().default("pending"),
    createdAt: created(),
  },
  (t) => [
    unique().on(t.ticket, t.kind),
    foreignKey({
      name: "sms_hospital_ticket",
      columns: [t.hospital, t.ticket],
      foreignColumns: [tickets.hospital, tickets.id],
    }),
    index("sms_dispatch").on(t.hospital, t.status, t.createdAt),
    check(
      "sms_delivery",
      sql`${t.attempts}>=0 AND ${t.status} IN ('pending','sending','sent','delivered','failed','cancelled')`,
    ),
    check("sms_kind", sql`${t.kind} in ('confirmation','reminder')`),
  ],
);
export const events = pgTable(
  "queue_events",
  {
    id: serial("id").primaryKey(),
    ticket: integer("ticket_id")
      .notNull()
      .references(() => tickets.id),
    hospital: integer("hospital_id").notNull(),
    actor: integer("actor_user_id"),
    action: text("action").notNull(),
    position: integer("position"),
    createdAt: created(),
  },
  (t) => [
    foreignKey({
      name: "event_hospital_ticket",
      columns: [t.hospital, t.ticket],
      foreignColumns: [tickets.hospital, tickets.id],
    }),
    foreignKey({
      name: "event_staff_actor",
      columns: [t.hospital, t.actor],
      foreignColumns: [members.hospital, members.user],
    }),
    index("ticket_history").on(t.hospital, t.ticket, t.createdAt, t.id),
  ],
);
