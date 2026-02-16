import { integer, pgTable, serial, timestamp, varchar } from "drizzle-orm/pg-core"
import { patients } from "./patient.schema"
import { doctors } from "./doctor.schema"

export const queue = pgTable("queue", {
    id: serial("id").primaryKey(),
    patientId: integer("patient_id")
        .references(() => patients.id)
        .notNull(),
    doctorId: integer("doctor_id")
        .references(() => doctors.id),
    tokenNumber: integer("token_number").notNull(),
    status: varchar("status", { length: 50 }).default("waiting"), // waiting | consulting | completed | cancelled
    priority: varchar("priority", { length: 20 }).default("normal"), // normal | urgent | emergency
    notes: varchar("notes", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
})
