import { patients } from "../schema/patient.schema"

export type Patient = typeof patients.$inferSelect
export type NewPatient = typeof patients.$inferInsert
