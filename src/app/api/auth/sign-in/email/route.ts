import { staffRequest } from "../../staff-request";
export function POST(request: Request) {
  return staffRequest(request, "sign-in/email");
}
