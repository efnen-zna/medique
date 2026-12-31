import { hospitals } from "./hospital.schema";
import {
  pgTable,
  serial,
  varchar,
  timestamp,
  integer,
  unique,
  index,
} from "drizzle-orm/pg-core";

export const patients = pgTable(
  "patients",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    hospital: integer("hospital_id").references(() => hospitals.id),
    language: varchar("language", { length: 10 }).default("en"),
    phone: varchar("phone", { length: 20 }),
    email: varchar("email", { length: 255 }),
    age: integer("age"),
    gender: varchar("gender", { length: 20 }),
    address: varchar("address", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (t) => [
    unique().on(t.hospital, t.id),
    index("patients_phone_by_hospital").on(t.hospital, t.phone),
  ],
);
