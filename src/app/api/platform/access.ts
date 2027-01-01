import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { platformAdmins, users } from "@/db/schema";
import { currentSession } from "@/lib/staff-session";

export function reply(body: object, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export const failure = (error: string, status: number) =>
  reply({ error }, status);

export async function platformRequest<T>(
  request: Request,
  schema: z.ZodType<T>,
  execute: (data: T) => Promise<Response>,
) {
  const origin = process.env.BETTER_AUTH_URL;
  if (!origin || request.headers.get("origin") !== origin)
    return failure("Use the configured Medique site.", 403);
  const session = await currentSession();
  if (!session) return failure("Your session expired. Sign in again.", 401);
  const [grant] = await db
    .select({ id: users.id })
    .from(platformAdmins)
    .innerJoin(users, eq(users.id, platformAdmins.user))
    .where(eq(users.authId, session.user.id));
  if (!grant) return failure("Super admin access required.", 403);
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
        : "Check the submitted fields.",
      400,
    );
  }
  try {
    return await execute(parsed.data);
  } catch (error) {
    const cause = error instanceof Error ? error.cause : null;
    if (
      cause &&
      typeof cause === "object" &&
      "code" in cause &&
      cause.code === "23505"
    ) {
      const registration =
        "constraint" in cause &&
        cause.constraint === "hospitals_registration_number_unique";
      return failure(
        registration
          ? "This registration number is already in use."
          : "An account already exists for this email.",
        409,
      );
    }
    return failure("Could not save changes. Please try again.", 500);
  }
}

export const recordId = z.number().int().positive().max(2147483647);
export const revision = { id: recordId, version: recordId };
export const conflict = () =>
  failure(
    "This hospital changed. Close this panel and refresh the directory before retrying.",
    409,
  );
