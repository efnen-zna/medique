import { staffData } from "../staff-data";
export function GET(request: Request) {
  return staffData(request, "doctor");
}
