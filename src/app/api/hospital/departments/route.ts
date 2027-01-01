import { and, eq, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { departments } from "@/db/schema";
import {
  failure,
  field,
  hospitalWrite,
  missing,
  recordId,
  reply,
} from "../access";

const create = z.strictObject({
  hospital: recordId,
  name: field(100).transform((value) => value.replace(/\s+/g, " ")),
});
const change = create.extend({ id: recordId });
function save(request: Request, edit: boolean) {
  return hospitalWrite(request, edit ? change : create, async (tx, data) => {
    const { hospital, name } = data;
    const id = "id" in data ? recordId.parse(data.id) : undefined;
    const [duplicate] = await tx
      .select({ id: departments.id })
      .from(departments)
      .where(
        and(
          eq(departments.hospital, hospital),
          sql`lower(${departments.name})=lower(${name})`,
          id ? ne(departments.id, id) : undefined,
        ),
      );
    if (duplicate) return failure("That department already exists here.", 409);
    if (!id) {
      const [row] = await tx
        .insert(departments)
        .values({ hospital, name })
        .returning();
      return reply(row, 201);
    }
    const [row] = await tx
      .update(departments)
      .set({ name })
      .where(and(eq(departments.hospital, hospital), eq(departments.id, id)))
      .returning();
    return row ? reply(row) : missing();
  });
}
export const POST = (request: Request) => save(request, false);
export const PATCH = (request: Request) => save(request, true);
export function DELETE(request: Request) {
  return hospitalWrite(
    request,
    change.omit({ name: true }),
    async (tx, { id, hospital }) => {
      const [row] = await tx
        .delete(departments)
        .where(and(eq(departments.hospital, hospital), eq(departments.id, id)))
        .returning();
      return row ? reply(row) : missing();
    },
  );
}
