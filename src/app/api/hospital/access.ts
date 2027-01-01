import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { hospitals, members, users } from "@/db/schema";
import { currentSession } from "@/lib/staff-session";
import { failure, reply, recordId } from "../platform/access";

export { failure, reply, recordId };
export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
export const field = (limit: number) =>
  z
    .string()
    .trim()
    .min(1, "Required")
    .max(limit)
    .regex(/^[^\p{Cc}]+$/u, "Use one line.");
export const missing = () =>
  failure("Record unavailable in this hospital. Refresh and try again.", 404);

// Serialize changes within a hospital, including concurrent edits and suspension.
export async function hospitalWrite<T extends { hospital: number }>(
  request: Request,
  schema: z.ZodType<T>,
  execute: (tx: Transaction, input: T) => Promise<Response>,
) {
  const origin = process.env.BETTER_AUTH_URL;
  if (!origin || request.headers.get("origin") !== origin)
    return failure("Use the configured Medique site.", 403);
  const session = await currentSession();
  if (!session) return failure("Session expired. Sign in again.", 401);
  if (
    request.headers.get("content-type")?.split(";")[0].trim() !==
    "application/json"
  )
    return failure("Expected JSON.", 415);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return failure(
      issue.path.length
        ? String(issue.path[0]) + " — " + issue.message
        : "Check all fields.",
      400,
    );
  }
  const { hospital } = parsed.data;
  try {
    return await db.transaction(async (tx) => {
      const [access] = await tx
        .select({ id: hospitals.id })
        .from(hospitals)
        .innerJoin(members, eq(members.hospital, hospitals.id))
        .innerJoin(users, eq(users.id, members.user))
        .where(
          and(
            eq(hospitals.id, hospital),
            eq(hospitals.active, true),
            eq(members.role, "hospital_admin"),
            eq(users.authId, session.user.id),
          ),
        )
        .for("update", { of: [hospitals, members] });
      if (!access) return failure("Hospital admin access required.", 403);
      return execute(tx, parsed.data);
    });
  } catch (error) {
    const cause = error instanceof Error ? error.cause : null;
    if (cause && typeof cause === "object" && "code" in cause) {
      if (cause.code === "23505")
        return failure("This record already exists. Check your details.", 409);
      if (cause.code === "23503")
        return failure("This record is in use. Refresh before retrying.", 409);
    }
    return failure("Could not save changes. Refresh before retrying.", 500);
  }
}
