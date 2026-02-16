import { db } from "../index"
import { queue } from "../schema/queue.schema"
import { eq } from "drizzle-orm"
import { NewQueueItem } from "../models/queue.model"

export async function getAllQueueItems() {
    return await db.select().from(queue)
}

export async function getQueueItemById(id: number) {
    const result = await db.select().from(queue).where(eq(queue.id, id))
    return result[0] ?? null
}

export async function getQueueByStatus(status: string) {
    return await db.select().from(queue).where(eq(queue.status, status))
}

export async function getQueueByDoctorId(doctorId: number) {
    return await db.select().from(queue).where(eq(queue.doctorId, doctorId))
}

export async function createQueueItem(data: NewQueueItem) {
    const result = await db.insert(queue).values(data).returning()
    return result[0]
}

export async function updateQueueItem(id: number, data: Partial<NewQueueItem>) {
    const result = await db.update(queue).set(data).where(eq(queue.id, id)).returning()
    return result[0]
}

export async function deleteQueueItem(id: number) {
    return await db.delete(queue).where(eq(queue.id, id))
}
