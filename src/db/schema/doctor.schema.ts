import { pgTable, serial, varchar, timestamp, integer } from "drizzle-orm/pg-core"
import { users } from "./user.schema"

export const doctors = pgTable("doctors", {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
        .references(() => users.id)
        .notNull()
        .unique(),
    specialization: varchar("specialization", { length: 255 }).notNull(),
    licenseNumber: varchar("license_number", { length: 100 }).notNull().unique(),
    department: varchar("department", { length: 255 }),
    isAvailable: varchar("is_available", { length: 10 }).default("true"),
    createdAt: timestamp("created_at").defaultNow(),
})
