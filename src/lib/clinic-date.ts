import { z } from "zod";
export const clinicDay = z.iso
  .date()
  .refine((s) => s >= "1900-01-01" && s <= "9999-12-31");
export function clinicToday() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
