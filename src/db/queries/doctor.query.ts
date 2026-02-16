import { db } from "../index"
import { doctors } from "../schema/doctor.schema"
import { eq } from "drizzle-orm"
import { NewDoctor } from "../models/doctor.model"

export async function getAllDoctors() {
    return await db.select().from(doctors)
}

export async function getDoctorById(id: number) {
    const result = await db.select().from(doctors).where(eq(doctors.id, id))
    return result[0] ?? null
}

export async function getDoctorByUserId(userId: number) {
    const result = await db.select().from(doctors).where(eq(doctors.userId, userId))
    return result[0] ?? null
}

export async function createDoctor(data: NewDoctor) {
    const result = await db.insert(doctors).values(data).returning()
    return result[0]
}

export async function updateDoctor(id: number, data: Partial<NewDoctor>) {
    const result = await db.update(doctors).set(data).where(eq(doctors.id, id)).returning()
    return result[0]
}

export async function deleteDoctor(id: number) {
    return await db.delete(doctors).where(eq(doctors.id, id))
}
