import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { hospitals } from "@/db/schema";
import { platformRequest, revision, conflict, reply } from "../../access";

const change = z.strictObject({ ...revision, active: z.boolean() });
export function PATCH(request: Request) {
  return platformRequest(request, change, async ({ id, version, active }) => {
    const [result] = await db
      .update(hospitals)
      .set({ active, version: version + 1 })
      .where(
        and(
          eq(hospitals.id, id),
          eq(hospitals.version, version),
          eq(hospitals.active, !active),
        ),
      )
      .returning({
        id: hospitals.id,
        active: hospitals.active,
        version: hospitals.version,
      });
    return result ? reply(result) : conflict();
  });
}
