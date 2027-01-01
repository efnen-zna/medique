import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { assignments } from "@/db/schema";
import { recordId } from "./access";

export const identity = z.strictObject({
  hospital: recordId,
  doctor: recordId,
  department: recordId,
});
export function matchAssignment(key: z.infer<typeof identity>) {
  return and(
    eq(assignments.hospital, key.hospital),
    eq(assignments.doctor, key.doctor),
    eq(assignments.department, key.department),
  );
}

// Work in integer paise. Reject decimals with more than two digits instead of rounding.
export const rupees = z
  .string()
  .trim()
  .regex(
    /^\d{1,8}(\.\d{1,2})?$/,
    "Enter rupees with at most two decimal places.",
  )
  .transform((value) => {
    const [whole, fraction = ""] = value.split(".");
    return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  })
  .pipe(z.number().int().max(2147483647));
