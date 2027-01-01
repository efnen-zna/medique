import { z } from "zod";
import { provision } from "@/lib/provision";
import { platformRequest, recordId, reply, failure } from "../../access";

const administrator = z.strictObject({
  hospital: recordId,
  name: z
    .string()
    .trim()
    .min(1)
    .max(255)
    .regex(/^[^\p{Cc}]+$/u),
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
});
export function POST(request: Request) {
  return platformRequest(
    request,
    administrator,
    async ({ hospital, name, email }) => {
      const credentials = await provision(
        { name, email },
        { role: "hospital_admin", hospital },
      );
      return credentials
        ? reply(
            { email: credentials.email, password: credentials.password },
            201,
          )
        : failure("Select an active hospital.", 409);
    },
  );
}
