import { db } from "../index"
import { patients } from "../schema/patient.schema"
import { eq } from "drizzle-orm"
import { NewPatient } from "../models/patient.model"

export async function getAllPatients() {
    return await db.select().from(patients)
}

export async function getPatientById(id: number) {
    const result = await db.select().from(patients).where(eq(patients.id, id))
    return result[0] ?? null
}

export async function createPatient(data: NewPatient) {
    const result = await db.insert(patients).values(data).returning()
    return result[0]
}

export async function updatePatient(id: number, data: Partial<NewPatient>) {
    const result = await db.update(patients).set(data).where(eq(patients.id, id)).returning()
    return result[0]
}

export async function deletePatient(id: number) {
    return await db.delete(patients).where(eq(patients.id, id))
}
