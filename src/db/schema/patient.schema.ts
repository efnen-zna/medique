import { pgTable, serial, varchar, timestamp, integer } from "drizzle-orm/pg-core"

export const patients = pgTable("patients", {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    phone: varchar("phone", { length: 20 }).notNull(),
    email: varchar("email", { length: 255 }),
    age: integer("age"),
    gender: varchar("gender", { length: 20 }),
    address: varchar("address", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow(),
})
