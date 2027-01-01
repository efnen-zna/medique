import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { assignments, sessions, tickets } from "@/db/schema";
import { clinicToday } from "@/lib/clinic-date";
import {
  failure,
  hospitalWrite,
  missing,
  recordId,
  reply,
  type Transaction,
} from "../access";
import { identity, matchAssignment } from "../assignment";

const change = z.union([
  identity.extend({ active: z.boolean() }),
  z.strictObject({
    hospital: recordId,
    id: recordId,
    status: z.enum(["open", "break", "closed"]),
  }),
]);

async function hasPending(
  tx: Transaction,
  hospital: number,
  filter: { id: number } | { doctor: number; department: number },
) {
  const [ticket] = await tx
    .select({ id: tickets.id })
    .from(tickets)
    .innerJoin(
      sessions,
      and(eq(sessions.id, tickets.session), eq(sessions.hospital, hospital)),
    )
    .where(
      and(
        eq(tickets.hospital, hospital),
        inArray(tickets.status, ["waiting", "called", "consulting", "missed"]),
        "id" in filter
          ? eq(sessions.id, filter.id)
          : and(
              eq(sessions.doctor, filter.doctor),
              eq(sessions.department, filter.department),
            ),
      ),
    )
    .limit(1);
  return !!ticket;
}
const pending = () =>
  failure(
    "There are unresolved tickets. Pause the session or finish the queue first.",
    409,
  );

export function PATCH(request: Request) {
  return hospitalWrite(request, change, async (tx, data) => {
    const { hospital } = data;
    if ("active" in data) {
      const [assignment] = await tx
        .select()
        .from(assignments)
        .where(matchAssignment(data))
        .for("update");
      if (!assignment) return missing();
      if (!data.active && (await hasPending(tx, hospital, data)))
        return pending();
      await tx
        .update(assignments)
        .set({ active: data.active })
        .where(matchAssignment(data));
      return reply({ active: data.active });
    }
    const match = and(
      eq(sessions.hospital, hospital),
      eq(sessions.id, data.id),
    );
    const [session] = await tx
      .select()
      .from(sessions)
      .where(match)
      .for("update");
    if (!session) return missing();
    if (
      session.day < clinicToday() ||
      session.status === "closed" ||
      session.status === data.status
    )
      return failure(
        "Session unavailable for this change. Refresh the schedule.",
        409,
      );
    if (data.status === "closed") {
      if (await hasPending(tx, hospital, data)) return pending();
    } else {
      const [assignment] = await tx
        .select()
        .from(assignments)
        .where(matchAssignment(session));
      if (!assignment?.active)
        return failure("Restore this doctor's assignment first.", 409);
    }
    await tx.update(sessions).set({ status: data.status }).where(match);
    return reply({ status: data.status });
  });
}
