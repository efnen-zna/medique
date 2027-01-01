import { and, eq } from "drizzle-orm";
import { assignments, departments, doctors, members } from "@/db/schema";
import { field, hospitalWrite, missing, reply } from "../access";
import { identity, matchAssignment, rupees } from "../assignment";

const input = identity.extend({ room: field(50), fee: rupees });
export function POST(request: Request) {
  return hospitalWrite(
    request,
    input,
    async (tx, { hospital, doctor, department, room, fee }) => {
      const [target] = await tx
        .select({ id: doctors.userId })
        .from(members)
        .innerJoin(doctors, eq(doctors.userId, members.user))
        .innerJoin(departments, eq(departments.hospital, members.hospital))
        .where(
          and(
            eq(members.hospital, hospital),
            eq(members.user, doctor),
            eq(members.role, "doctor"),
            eq(departments.id, department),
          ),
        );
      if (!target) return missing();
      await tx
        .insert(assignments)
        .values({
          hospital,
          doctor,
          department,
          defaultRoom: room,
          defaultFee: fee,
        });
      return reply({ doctor, department }, 201);
    },
  );
}
export function PATCH(request: Request) {
  return hospitalWrite(request, input, async (tx, { room, fee, ...key }) => {
    const [updated] = await tx
      .update(assignments)
      .set({ defaultRoom: room, defaultFee: fee })
      .where(matchAssignment(key))
      .returning({ id: assignments.doctor });
    return updated ? reply(updated) : missing();
  });
}
