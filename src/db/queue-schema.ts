import { integer, pgTable, serial, timestamp, varchar } from "drizzle-orm/pg-core";
import { patients } from "./patient-schema";

export const queue = pgTable("queue", {
    id: serial("id").primaryKey(),
    patientId: integer("patient_id")
        .references(() => patients.id)
        .notNull(),
    tokenNumber: integer("token_number").notNull(),
    status: varchar("status", { length: 50 }).default("waiting"),
    createdAt: timestamp("created_at").defaultNow(),
});