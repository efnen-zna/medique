import { and, eq, lt, gt, ne, or, sql } from "drizzle-orm";
import { z } from "zod";
import { assignments, doctors, sessions, tickets } from "@/db/schema";
import { clinicDay, clinicToday } from "@/lib/clinic-date";
import {
  failure,
  field,
  hospitalWrite,
  missing,
  recordId,
  reply,
} from "../access";
import { identity, matchAssignment, rupees } from "../assignment";

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM.");
const slot = identity.extend({
  fee: rupees.optional(),
  day: clinicDay,
  start: time,
  end: time,
  room: field(50),
  prefix: field(8)
    .toUpperCase()
    .regex(
      /^[A-Z][A-Z0-9-]*$/,
      "Start with a letter. Use letters, digits or dashes.",
    ),
});
const requestSchema = slot.extend({ id: recordId.optional() });
async function save(request: Request, editing: boolean) {
  return hospitalWrite(request, requestSchema, async (tx, data) => {
    const { hospital, department, doctor, day, room, start, end, prefix } =
      data;
    const id = data.id;
    if (editing !== !!id) return failure("Check the session ID.", 400);
    if (day < clinicToday() || start >= end)
      return failure(
        "Choose today or later and an end time after the start.",
        400,
      );
    const [assignment] = await tx
      .select()
      .from(assignments)
      .where(and(matchAssignment(data), eq(assignments.active, true)));
    if (!assignment) return missing();
    // Serialize bookings across hospitals for a shared doctor, in addition to the hospital lock.
    await tx
      .select({ id: doctors.userId })
      .from(doctors)
      .where(eq(doctors.userId, doctor))
      .for("update");
    if (id) {
      const [existing] = await tx
        .select()
        .from(sessions)
        .where(
          and(
            eq(sessions.hospital, hospital),
            eq(sessions.id, id),
            eq(sessions.doctor, doctor),
            eq(sessions.department, department),
            eq(sessions.day, day),
          ),
        )
        .for("update");
      if (!existing) return missing();
      if (existing.status === "closed")
        return failure("Closed sessions cannot be changed.", 409);
      const [issued] = await tx
        .select({ id: tickets.id })
        .from(tickets)
        .where(and(eq(tickets.hospital, hospital), eq(tickets.session, id)))
        .limit(1);
      if (issued)
        return failure(
          "Tickets have already been issued for this session.",
          409,
        );
    }
    const [conflict] = await tx
      .select({ id: sessions.id })
      .from(sessions)
      .where(
        and(
          eq(sessions.day, day),
          id ? ne(sessions.id, id) : undefined,
          or(
            and(
              eq(sessions.hospital, hospital),
              sql`upper(${sessions.prefix})=${prefix}`,
            ),
            and(
              ne(sessions.status, "closed"),
              lt(sessions.start, end),
              gt(sessions.end, start),
              or(
                eq(sessions.doctor, doctor),
                and(
                  eq(sessions.hospital, hospital),
                  sql`lower(btrim(${sessions.room}))=lower(${room})`,
                ),
              ),
            ),
          ),
        ),
      )
      .limit(1);
    if (conflict)
      return failure(
        "The doctor or room is already booked, or this token prefix is in use that day.",
        409,
      );
    const details = { room, start, end, prefix };
    if (id) {
      await tx
        .update(sessions)
        .set({ ...details, fee: data.fee })
        .where(and(eq(sessions.id, id), eq(sessions.hospital, hospital)));
      return reply({ id });
    }
    const [created] = await tx
      .insert(sessions)
      .values({
        hospital,
        department,
        doctor,
        day,
        ...details,
        fee: data.fee ?? assignment.defaultFee,
      })
      .returning({ id: sessions.id });
    return reply(created, 201);
  });
}
export const POST = (request: Request) => save(request, false);
export const PATCH = (request: Request) => save(request, true);
