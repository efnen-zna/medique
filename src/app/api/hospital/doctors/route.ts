import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { doctors, members } from "@/db/schema";
import { provision } from "@/lib/provision";
import {
  failure,
  field,
  hospitalWrite,
  missing,
  recordId,
  reply,
} from "../access";

const profile = z.strictObject({
  hospital: recordId,
  specialization: field(120),
  licenseNumber: field(100)
    .toUpperCase()
    .regex(/^[A-Z0-9][A-Z0-9./_-]*$/, "Enter a valid licence number."),
});
const register = profile.extend({
  name: field(160),
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
});

export function POST(request: Request) {
  return hospitalWrite(
    request,
    register,
    async (tx, { hospital, name, email, ...details }) => {
      const account = await provision(
        { name, email },
        { hospital, role: "doctor" },
        tx,
      );
      if (!account) return missing();
      await tx.insert(doctors).values({ userId: account.user, ...details });
      return reply({ email: account.email, password: account.password }, 201);
    },
  );
}

// Complete an already provisioned doctor membership without resetting its login.
export function PATCH(request: Request) {
  return hospitalWrite(
    request,
    profile.extend({ doctor: recordId }),
    async (tx, { hospital, doctor, ...details }) => {
      const [member] = await tx
        .select()
        .from(members)
        .where(
          and(
            eq(members.hospital, hospital),
            eq(members.user, doctor),
            eq(members.role, "doctor"),
          ),
        );
      if (!member) return missing();
      const [added] = await tx
        .insert(doctors)
        .values({ userId: doctor, ...details })
        .onConflictDoNothing()
        .returning({ id: doctors.id });
      return added
        ? reply(added)
        : failure("This profile or licence is already registered.", 409);
    },
  );
}
