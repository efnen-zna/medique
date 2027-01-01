import { randomUUID } from "node:crypto";
import { z } from "zod";
import { db } from "@/db";
import { hospitals } from "@/db/schema";
import { platformRequest, reply } from "../access";

const field = (max: number) =>
  z
    .string()
    .trim()
    .min(1, "Required")
    .max(max)
    .regex(/^[^\u0000-\u001f\u007f]+$/u, "Use a single line of text.");
const hospital = z.strictObject({
  name: field(160),
  registration: field(80)
    .toUpperCase()
    .regex(
      /^[A-Z0-9][A-Z0-9./_-]*$/,
      "Use letters, numbers, dots, dashes, underscores or slashes.",
    ),
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  phone: field(25)
    .regex(/^\+?[0-9][0-9 ()-]*$/, "Enter a phone number.")
    .refine(
      (v) => /^\d{7,15}$/.test(v.replace(/\D/g, "")),
      "Use 7 to 15 digits.",
    ),
  address: field(300),
  city: field(100),
  state: field(100),
});

export function POST(request: Request) {
  return platformRequest(request, hospital, async (data) => {
    const [created] = await db
      .insert(hospitals)
      .values({ ...data, slug: randomUUID() })
      .returning({ id: hospitals.id });
    return reply(created, 201);
  });
}
