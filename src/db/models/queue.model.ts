import { queue } from "../schema/queue.schema"

export type QueueItem = typeof queue.$inferSelect
export type NewQueueItem = typeof queue.$inferInsert
