import { doctors } from "../schema/doctor.schema"

export type Doctor = typeof doctors.$inferSelect
export type NewDoctor = typeof doctors.$inferInsert
